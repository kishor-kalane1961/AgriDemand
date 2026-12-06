package com.agridemand.backend.contact.service;

import com.agridemand.backend.contact.dto.ContactRequest;
import com.agridemand.backend.contact.dto.SupportMessages;
import com.agridemand.backend.contact.entity.ContactMessage;
import com.agridemand.backend.contact.entity.ContactReply;
import com.agridemand.backend.contact.repository.ContactMessageRepository;
import com.agridemand.backend.contact.repository.ContactReplyRepository;
import com.agridemand.backend.mail.EmailService;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
public class ContactService {

    private final ContactMessageRepository repository;
    private final ContactReplyRepository replies;
    private final EmailService email;

    public ContactService(ContactMessageRepository repository, ContactReplyRepository replies, EmailService email) {
        this.repository = repository;
        this.replies = replies;
        this.email = email;
    }

    @Transactional
    public void submit(ContactRequest request) {
        email.contactSubmitted(repository.save(new ContactMessage(request)));
    }

    @Transactional(readOnly = true)
    public SupportMessages.ListPage list(String query, ContactMessage.Status status, int page) {
        if (query.length() > 100 || page < 0 || page > 100_000) {
            throw new IllegalArgumentException("Check the submitted information.");
        }
        String term = query.trim().toLowerCase(Locale.ROOT)
                .replace("!", "!!").replace("%", "!%").replace("_", "!_");
        var results = repository.search(status, "%" + term + "%", PageRequest.of(page, 25));
        return new SupportMessages.ListPage(results.getContent().stream().map(SupportMessages.Summary::from).toList(),
                results.getNumber(), results.getTotalPages());
    }

    @Transactional(readOnly = true)
    public SupportMessages.Detail detail(long id) {
        return toDetail(repository.findById(id).orElseThrow(ContactService::notFound));
    }

    @Transactional
    public SupportMessages.Detail updateStatus(long id, ContactMessage.Status status) {
        var message = repository.findForUpdate(id).orElseThrow(ContactService::notFound);
        message.updateStatus(status);
        return toDetail(message);
    }

    @Transactional
    public SupportMessages.Reply reply(long id, String authorEmail, String body) {
        var message = repository.findForUpdate(id).orElseThrow(ContactService::notFound);
        var reply = replies.save(new ContactReply(message, authorEmail, body.trim()));
        email.contactReply(message, reply);
        return SupportMessages.Reply.from(reply);
    }

    private SupportMessages.Detail toDetail(ContactMessage message) {
        return new SupportMessages.Detail(SupportMessages.Summary.from(message), message.getMessage(),
                replies.findByContactIdOrderByCreatedAtAscIdAsc(message.getId()).stream()
                        .map(SupportMessages.Reply::from).toList());
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Support message not found.");
    }
}
