package com.agridemand.backend.product.controller;

import com.agridemand.backend.product.dto.ProductRequest;
import com.agridemand.backend.product.dto.ProductResponse;
import com.agridemand.backend.product.service.ProductService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
public class ProductController {
    public record StockRequest(@NotNull @PositiveOrZero @Max(2147483647) @Digits(integer = 10, fraction = 0) BigDecimal quantity) {
    }

    public record RestockRequest(@NotNull @Positive @Max(2147483647) @Digits(integer = 10, fraction = 0) BigDecimal quantity) {
    }

    private final ProductService products;

    public ProductController(ProductService products) {
        this.products = products;
    }

    @GetMapping({"/api/shop/products", "/api/shop/inventory", "/api/admin/products"})
    public List<ProductResponse> listManaged(Authentication auth) {
        return products.listManaged(auth.getName(), admin(auth));
    }

    @GetMapping({"/api/shop/products/{id}", "/api/admin/products/{id}"})
    public ProductResponse getManaged(@PathVariable Long id, Authentication auth) {
        return products.getManaged(id, auth.getName(), admin(auth));
    }

    @GetMapping("/api/farmer/products")
    public List<ProductResponse> browse() {
        return products.browse();
    }

    @GetMapping("/api/farmer/products/{id}")
    public ProductResponse browse(@PathVariable Long id) {
        return products.browse(id);
    }

    @PostMapping({"/api/shop/products", "/api/admin/products"})
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse add(@Valid @RequestBody ProductRequest request, Authentication auth) {
        return products.add(request, auth.getName(), admin(auth));
    }

    @PutMapping({"/api/shop/products/{id}", "/api/admin/products/{id}"})
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request, Authentication auth) {
        return products.update(id, request, auth.getName(), admin(auth));
    }

    @DeleteMapping({"/api/shop/products/{id}", "/api/admin/products/{id}"})
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        products.delete(id, auth.getName(), admin(auth));
    }

    @PutMapping("/api/shop/products/{id}/stock")
    public ProductResponse setStock(@PathVariable Long id, @Valid @RequestBody StockRequest stock, Authentication auth) {
        return products.setStock(id, stock.quantity().intValueExact(), auth.getName());
    }

    @PostMapping("/api/shop/products/{id}/restock")
    public ProductResponse restock(@PathVariable Long id, @Valid @RequestBody RestockRequest restock, Authentication auth) {
        return products.restock(id, restock.quantity().intValueExact(), auth.getName());
    }

    private static boolean admin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
    }
}
