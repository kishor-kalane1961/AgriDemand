package com.agridemand.backend.contact.controller;

import com.agridemand.backend.contact.dto.SupportMessages;
import com.agridemand.backend.contact.entity.ContactMessage;
import com.agridemand.backend.contact.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/support-messages")
public class AdminContactController {
    private final ContactService service;

    public AdminContactController(ContactService service) {
        this.service = service;
    }

    @GetMapping
    public SupportMessages.ListPage list(@RequestParam(defaultValue = "") String q,
                                         @RequestParam(required = false) ContactMessage.Status status,
                                         @RequestParam(defaultValue = "0") int page) {
        return service.list(q, status, page);
    }

    @GetMapping("/{id}")
    public SupportMessages.Detail detail(@PathVariable long id) {
        return service.detail(id);
    }

    @PostMapping("/{id}/replies")
    @ResponseStatus(HttpStatus.CREATED)
    public SupportMessages.Reply reply(@PathVariable long id, @Valid @RequestBody SupportMessages.SendReply request,
                                       Authentication authentication) {
        return service.reply(id, authentication.getName(), request.body());
    }

    @PatchMapping("/{id}/status")
    public SupportMessages.Detail status(@PathVariable long id, @Valid @RequestBody SupportMessages.ChangeStatus request) {
        return service.updateStatus(id, request.status());
    }
}
