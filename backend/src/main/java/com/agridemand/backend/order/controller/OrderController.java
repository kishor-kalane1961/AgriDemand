package com.agridemand.backend.order.controller;

import com.agridemand.backend.order.dto.OrderDto;
import com.agridemand.backend.order.dto.SalesReport;
import com.agridemand.backend.order.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class OrderController {
    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    @GetMapping("/farmer/orders")
    public List<OrderDto> farmerHistory(Authentication auth) {
        return orders.farmerHistory(auth.getName());
    }

    @GetMapping("/farmer/orders/{id}")
    public OrderDto farmerView(Authentication auth, @PathVariable Long id) {
        return orders.farmerView(auth.getName(), id);
    }

    @PostMapping("/farmer/orders")
    public OrderDto place(Authentication auth, @Valid @RequestBody OrderDto.Create request) {
        return orders.place(auth.getName(), request);
    }

    @GetMapping("/shop/orders")
    public List<OrderDto> shopHistory(Authentication auth) {
        return orders.shopHistory(auth.getName());
    }

    @GetMapping("/shop/orders/{id}")
    public OrderDto shopView(Authentication auth, @PathVariable Long id) {
        return orders.shopView(auth.getName(), id);
    }

    @PutMapping("/shop/orders/{id}/status")
    public OrderDto updateStatus(Authentication auth, @PathVariable Long id, @Valid @RequestBody OrderDto.UpdateStatus request) {
        return orders.updateStatus(auth.getName(), id, request.status());
    }

    @GetMapping("/shop/sales")
    public SalesReport sales(Authentication auth) {
        return orders.sales(auth.getName());
    }

    @GetMapping("/admin/orders")
    public List<OrderDto> adminHistory() {
        return orders.adminHistory();
    }
}
