package com.agridemand.backend.order.service;

import com.agridemand.backend.enquiry.entity.Enquiry;
import com.agridemand.backend.enquiry.repository.EnquiryRepository;
import com.agridemand.backend.notification.service.NotificationEvents;
import com.agridemand.backend.order.dto.OrderDto;
import com.agridemand.backend.order.dto.SalesReport;
import com.agridemand.backend.order.entity.OrderItem;
import com.agridemand.backend.order.entity.PurchaseOrder;
import com.agridemand.backend.order.entity.PurchaseOrder.*;
import com.agridemand.backend.order.repository.OrderRepository;
import com.agridemand.backend.product.entity.Product;
import com.agridemand.backend.product.repository.ProductRepository;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class OrderService {
    private static final BigDecimal FARM_DELIVERY_FEE = new BigDecimal("150.00");

    private final OrderRepository orders;
    private final ProductRepository products;
    private final EnquiryRepository enquiries;
    private final UserRepository users;
    private final NotificationEvents notifications;

    public OrderService(OrderRepository orders, ProductRepository products, EnquiryRepository enquiries, UserRepository users, NotificationEvents notifications) {
        this.orders = orders;
        this.products = products;
        this.enquiries = enquiries;
        this.users = users;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<OrderDto> farmerHistory(String email) {
        return orders.findByFarmerEmailOrderByCreatedAtDescIdDesc(email).stream().map(OrderDto::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderDto farmerView(String email, Long id) {
        return OrderDto.from(orders.findByIdAndFarmerEmail(id, email).orElseThrow(OrderService::orderNotFound));
    }

    @Transactional(readOnly = true)
    public List<OrderDto> shopHistory(String email) {
        return orders.findByShopUserEmailOrderByCreatedAtDescIdDesc(email).stream().map(OrderDto::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderDto shopView(String email, Long id) {
        return OrderDto.from(orders.findByIdAndShopUserEmail(id, email).orElseThrow(OrderService::orderNotFound));
    }

    @Transactional(readOnly = true)
    public SalesReport sales(String email) {
        return SalesReport.from(orders.findByShopUserEmailAndStatusOrderByCreatedAtDescIdDesc(email, Status.COMPLETED)
                .stream().map(OrderDto::from).toList());
    }

    @Transactional(readOnly = true)
    public List<OrderDto> adminHistory() {
        return orders.findAllByOrderByCreatedAtDescIdDesc().stream().map(OrderDto::from).toList();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderDto place(String email, OrderDto.Create request) {
        String address = request.deliveryAddress() == null ? "" : request.deliveryAddress().trim();
        if (request.deliveryType() == Delivery.FARM_DELIVERY && address.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a delivery address");
        }

        String key = request.requestKey().toString();
        var existing = orders.findByFarmerEmailAndRequestKey(email, key);
        if (existing.isPresent()) return verifyRetry(existing.get(), request, address);

        var product = products.findForUpdate(request.productId());
        existing = orders.findByFarmerEmailAndRequestKey(email, key);
        if (existing.isPresent()) return verifyRetry(existing.get(), request, address);

        return create(users.findByEmail(email).orElseThrow(), product.orElseThrow(OrderService::productNotFound),
                request.quantity().intValueExact(), request.deliveryType(), address, request.paymentMethod(), key, null);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderDto convert(String email, Long id) {
        // Lock the product before the enquiry so conversion and product deletion use the same lock order.
        var product = enquiries.findProductId(id, email).flatMap(products::findForUpdate);
        var enquiry = enquiries.findForUpdate(id)
                .filter(value -> value.getShop().getUser().getEmail().equals(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        var existing = orders.findByEnquiryId(id);
        if (existing.isPresent()) return OrderDto.from(existing.get());

        Product selected = product.orElseThrow(OrderService::productNotFound);
        if (!selected.getUnit().equals(enquiry.getUnit())) {
            throw conflict("The product unit has changed since the enquiry was submitted");
        }
        if (!enquiry.getFarmer().isEnabled()) throw conflict("The farmer's account is disabled");
        OrderDto result = create(enquiry.getFarmer(), selected, enquiry.getQuantity(), Delivery.SHOP_PICKUP, "",
                PaymentMethod.CASH_ON_DELIVERY, null, enquiry);
        enquiry.setStatus(Enquiry.Status.CONVERTED_TO_ORDER);
        return result;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderDto updateStatus(String email, Long id, Status next) {
        var order = orders.findForUpdate(id).filter(value -> value.getShop().getUser().getEmail().equals(email))
                .orElseThrow(OrderService::orderNotFound);
        if (order.getStatus() == next) return OrderDto.from(order);
        if (!order.getStatus().permits(next)) throw conflict("This order cannot move to the requested status");

        if (next == Status.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                Product product = products.findForUpdate(item.getOriginalProductId()).orElseThrow(OrderService::productNotFound);
                long quantity = (long) product.getAvailableQuantity() + item.getQuantity();
                if (quantity > Integer.MAX_VALUE) throw conflict("Restoring this order would exceed the stock limit");
                product.setAvailableQuantity((int) quantity);
            }
        }
        order.recordStatus(next);
        var response = OrderDto.from(order);
        notifications.orderUpdated(order, response.orderNumber());
        return response;
    }

    private OrderDto create(User farmer, Product product, int quantity, Delivery delivery, String address,
                            PaymentMethod payment, String key, Enquiry enquiry) {
        var shop = product.getShop();
        if (!shop.getUser().isEnabled() || (product.getExpiryDate() != null && product.getExpiryDate().isBefore(LocalDate.now()))) {
            throw productNotFound();
        }
        if (product.getAvailableQuantity() < quantity) throw conflict("The requested quantity exceeds available stock");
        if (product.getPrice().signum() <= 0) throw conflict("This product has no valid price");

        var order = new PurchaseOrder();
        order.setFarmer(farmer);
        order.setShop(shop);
        order.setEnquiry(enquiry);
        order.setRequestKey(key);
        order.setFarmerName(farmer.getFullName());
        order.setFarmerPhone(farmer.getMobileNumber());
        order.setShopName(shop.getShopName());
        order.setDeliveryType(delivery);
        order.setDeliveryAddress(delivery == Delivery.FARM_DELIVERY ? address
                : String.join(", ", shop.getShopAddress(), shop.getCity(), shop.getDistrict(), shop.getState()));
        order.setPaymentMethod(payment);
        var item = new OrderItem(order, product, quantity);
        order.getItems().add(item);
        order.setSubtotal(item.getLineTotal());
        order.setDeliveryFee(delivery == Delivery.FARM_DELIVERY ? FARM_DELIVERY_FEE : BigDecimal.ZERO.setScale(2));
        order.setTotalAmount(order.getSubtotal().add(order.getDeliveryFee()));
        order.recordStatus(Status.PENDING);
        boolean wasLow = NotificationEvents.lowStock(product);
        product.setAvailableQuantity(product.getAvailableQuantity() - quantity);
        var response = OrderDto.from(orders.save(order));
        notifications.orderReceived(order, response.orderNumber());
        notifications.stockChanged(product, wasLow);
        return response;
    }

    private static OrderDto verifyRetry(PurchaseOrder order, OrderDto.Create request, String address) {
        var item = order.getItems().get(0);
        if (!item.getOriginalProductId().equals(request.productId()) || item.getQuantity() != request.quantity().intValueExact()
                || order.getDeliveryType() != request.deliveryType() || order.getPaymentMethod() != request.paymentMethod()
                || (order.getDeliveryType() == Delivery.FARM_DELIVERY && !order.getDeliveryAddress().equals(address))) {
            throw conflict("This checkout reference was already used for a different order");
        }
        return OrderDto.from(order);
    }

    private static ResponseStatusException orderNotFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
    }

    private static ResponseStatusException productNotFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
    }

    private static ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
