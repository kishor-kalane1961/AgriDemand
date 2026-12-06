package com.agridemand.backend.contact.service;

import com.agridemand.backend.contact.dto.ContactRequest;
import com.agridemand.backend.contact.entity.ContactMessage;
import com.agridemand.backend.contact.repository.ContactMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {

    private final ContactMessageRepository repository;

    public ContactService(ContactMessageRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void submit(ContactRequest request) {
        repository.save(new ContactMessage(request));
    }
}
