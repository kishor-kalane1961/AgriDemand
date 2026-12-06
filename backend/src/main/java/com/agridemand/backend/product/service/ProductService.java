package com.agridemand.backend.product.service;

import com.agridemand.backend.notification.service.NotificationEvents;
import com.agridemand.backend.order.entity.PurchaseOrder.Status;
import com.agridemand.backend.order.repository.OrderRepository;
import com.agridemand.backend.product.dto.ProductRequest;
import com.agridemand.backend.product.dto.ProductResponse;
import com.agridemand.backend.product.entity.Product;
import com.agridemand.backend.product.repository.ProductCategoryRepository;
import com.agridemand.backend.product.repository.ProductRepository;
import com.agridemand.backend.shop.entity.ShopProfile;
import com.agridemand.backend.shop.repository.ShopProfileRepository;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepository products;
    private final ProductCategoryRepository categories;
    private final ShopProfileRepository shops;
    private final UserRepository users;
    private final OrderRepository orders;
    private final NotificationEvents notifications;

    public ProductService(ProductRepository products, ProductCategoryRepository categories,
                          ShopProfileRepository shops, UserRepository users, OrderRepository orders, NotificationEvents notifications) {
        this.products = products;
        this.categories = categories;
        this.shops = shops;
        this.users = users;
        this.orders = orders;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listManaged(String email, boolean admin) {
        var today = LocalDate.now();
        return (admin ? products.listCatalog() : products.listByOwner(email)).stream()
                .map(product -> ProductResponse.from(product, today)).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> browse() {
        var today = LocalDate.now();
        return products.listBrowsable(today).stream().map(product -> ProductResponse.from(product, today)).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse browse(Long id) {
        var today = LocalDate.now();
        Product product = products.findById(id).orElseThrow(ProductService::notFound);
        if (!product.getShop().getUser().isEnabled()
                || (product.getExpiryDate() != null && product.getExpiryDate().isBefore(today))) {
            throw notFound();
        }
        return ProductResponse.from(product, today);
    }

    @Transactional(readOnly = true)
    public ProductResponse getManaged(Long id, String email, boolean admin) {
        Product product = products.findById(id).orElseThrow(ProductService::notFound);
        requireOwner(product, email, admin);
        return response(product);
    }

    @Transactional
    public ProductResponse add(ProductRequest request, String email, boolean admin) {
        ShopProfile shop;
        if (admin) {
            if (request.shopOwnerId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a shop owner for this product");
            }
            shop = shops.findByUserId(request.shopOwnerId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop profile not found"));
        } else {
            shop = users.findByEmail(email).flatMap(user -> shops.findByUserId(user.getId()))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop profile not found"));
            verifyShopSelection(request, shop);
        }
        Product product = new Product();
        product.setShop(shop);
        apply(product, request);
        products.save(product);
        notifications.stockChanged(product, false);
        return response(product);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ProductResponse update(Long id, ProductRequest request, String email, boolean admin) {
        Product product = locked(id, email, admin);
        verifyShopSelection(request, product.getShop());
        long reserved = activeQuantity(id);
        if (reserved > 0 && !product.getUnit().equals(request.unit().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Complete or cancel active orders before changing the product unit");
        }
        validateStockCapacity(request.availableQuantity().longValueExact(), reserved);
        boolean wasLow = NotificationEvents.lowStock(product);
        apply(product, request);
        notifications.stockChanged(product, wasLow);
        return response(product);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void delete(Long id, String email, boolean admin) {
        Product product = locked(id, email, admin);
        if (activeQuantity(id) > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Complete or cancel active orders before deleting this product");
        }
        products.delete(product);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ProductResponse setStock(Long id, int quantity, String email) {
        Product product = locked(id, email, false);
        validateStockCapacity(quantity, activeQuantity(id));
        boolean wasLow = NotificationEvents.lowStock(product);
        product.setAvailableQuantity(quantity);
        notifications.stockChanged(product, wasLow);
        return response(product);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ProductResponse restock(Long id, int quantity, String email) {
        Product product = locked(id, email, false);
        long stock = (long) product.getAvailableQuantity() + quantity;
        validateStockCapacity(stock, activeQuantity(id));
        product.setAvailableQuantity((int) stock);
        return response(product);
    }

    private long activeQuantity(Long id) {
        return orders.activeQuantity(id, List.of(Status.COMPLETED, Status.CANCELLED));
    }

    private static void validateStockCapacity(long available, long reserved) {
        if (available + reserved > Integer.MAX_VALUE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The resulting stock quantity including active orders is too large");
        }
    }

    private Product locked(Long id, String email, boolean admin) {
        Product product = products.findForUpdate(id).orElseThrow(ProductService::notFound);
        requireOwner(product, email, admin);
        return product;
    }

    private static void requireOwner(Product product, String email, boolean admin) {
        if (!admin && !product.getShop().getUser().getEmail().equals(email)) throw notFound();
    }

    private static void verifyShopSelection(ProductRequest request, ShopProfile shop) {
        if (request.shopOwnerId() != null && !request.shopOwnerId().equals(shop.getUser().getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The product must stay with its assigned shop");
        }
    }

    private void apply(Product product, ProductRequest request) {
        var category = categories.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an existing category"));
        product.setCategory(category);
        product.setName(request.name().trim());
        product.setDescription(optionalText(request.description()));
        product.setPrice(request.price());
        product.setAvailableQuantity(request.availableQuantity().intValueExact());
        product.setMinStockThreshold(request.minStockThreshold().intValueExact());
        product.setUnit(request.unit().trim());
        product.setExpiryDate(request.expiryDate());
        product.setImage(imageUrl(request.image()));
        product.setSuitableCrops(optionalText(request.suitableCrops()));
        product.setManufacturer(optionalText(request.manufacturer()));
    }

    private static String imageUrl(String value) {
        String image = optionalText(value);
        if (image == null) return null;
        try {
            URI uri = URI.create(image);
            if (uri.getHost() != null && uri.getUserInfo() == null
                    && ("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))) {
                return image;
            }
        } catch (IllegalArgumentException ignored) {
            // Report the same validation error for malformed and unsupported URLs.
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid HTTP or HTTPS product image URL");
    }

    private static String optionalText(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static ProductResponse response(Product product) {
        return ProductResponse.from(product, LocalDate.now());
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
    }
}
