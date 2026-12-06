package com.agridemand.backend.enquiry.controller;

import com.agridemand.backend.enquiry.dto.EnquiryDto;
import com.agridemand.backend.enquiry.service.EnquiryService;
import com.agridemand.backend.order.dto.OrderDto;
import com.agridemand.backend.order.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class EnquiryController {
    private final EnquiryService enquiries;
    private final OrderService orders;

    public EnquiryController(EnquiryService enquiries, OrderService orders) {
        this.enquiries = enquiries;
        this.orders = orders;
    }

    @GetMapping("/farmer/enquiries")
    public List<EnquiryDto> farmerList(Authentication auth) {
        return enquiries.farmerList(auth.getName());
    }

    @PostMapping("/farmer/enquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public EnquiryDto submit(Authentication auth, @Valid @RequestBody EnquiryDto.Create request) {
        return enquiries.submit(auth.getName(), request);
    }

    @GetMapping("/shop/enquiries")
    public List<EnquiryDto> shopList(Authentication auth) {
        return enquiries.shopList(auth.getName());
    }

    @GetMapping("/shop/enquiries/{id}")
    public EnquiryDto view(Authentication auth, @PathVariable Long id) {
        return enquiries.shopView(auth.getName(), id);
    }

    @PostMapping("/shop/enquiries/{id}/respond")
    public EnquiryDto reply(Authentication auth, @PathVariable Long id, @Valid @RequestBody EnquiryDto.Reply request) {
        return enquiries.reply(auth.getName(), id, request);
    }

    @PostMapping("/shop/enquiries/{id}/convert-to-order")
    public OrderDto convert(Authentication auth, @PathVariable Long id) {
        return orders.convert(auth.getName(), id);
    }
}
