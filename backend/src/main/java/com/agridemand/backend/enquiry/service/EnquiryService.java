package com.agridemand.backend.enquiry.service;

import com.agridemand.backend.enquiry.dto.EnquiryDto;
import com.agridemand.backend.enquiry.entity.Enquiry;
import com.agridemand.backend.enquiry.repository.EnquiryRepository;
import com.agridemand.backend.notification.service.NotificationEvents;
import com.agridemand.backend.product.repository.ProductRepository;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class EnquiryService {
    private final EnquiryRepository enquiries;
    private final ProductRepository products;
    private final UserRepository users;
    private final NotificationEvents notifications;

    public EnquiryService(EnquiryRepository enquiries, ProductRepository products, UserRepository users, NotificationEvents notifications) {
        this.enquiries = enquiries;
        this.products = products;
        this.users = users;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<EnquiryDto> farmerList(String email) {
        return enquiries.findByFarmerEmailOrderByCreatedAtDescIdDesc(email).stream().map(EnquiryDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<EnquiryDto> shopList(String email) {
        return enquiries.findByShopUserEmailOrderByCreatedAtDescIdDesc(email).stream().map(EnquiryDto::from).toList();
    }

    @Transactional(readOnly = true)
    public EnquiryDto shopView(String email, Long id) {
        return EnquiryDto.from(enquiries.findByIdAndShopUserEmail(id, email).orElseThrow(EnquiryService::notFound));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public EnquiryDto submit(String email, EnquiryDto.Create request) {
        String key = request.requestKey() == null ? null : request.requestKey().toString();
        var existing = key == null ? null : enquiries.findByFarmerEmailAndRequestKey(email, key).orElse(null);
        if (existing != null) return retry(existing, request);
        var selected = products.findForUpdate(request.productId());
        existing = key == null ? null : enquiries.findByFarmerEmailAndRequestKey(email, key).orElse(null);
        if (existing != null) return retry(existing, request);
        var product = selected.orElseThrow(EnquiryService::productNotFound);
        if (!product.getShop().getUser().isEnabled()
                || (product.getExpiryDate() != null && product.getExpiryDate().isBefore(LocalDate.now()))) {
            throw productNotFound();
        }

        var enquiry = new Enquiry();
        enquiry.setFarmer(users.findByEmail(email).orElseThrow());
        enquiry.setShop(product.getShop());
        enquiry.setProduct(product);
        enquiry.setRequestKey(key);
        enquiry.setProductName(product.getName());
        enquiry.setUnit(product.getUnit());
        enquiry.setQuantity(request.quantity().intValueExact());
        enquiry.setMessage(request.message().trim());
        enquiries.save(enquiry);
        notifications.enquiryReceived(enquiry);
        return EnquiryDto.from(enquiry);
    }

    @Transactional
    public EnquiryDto reply(String email, Long id, EnquiryDto.Reply request) {
        var enquiry = enquiries.findForUpdate(id).orElseThrow(EnquiryService::notFound);
        if (!enquiry.getShop().getUser().getEmail().equals(email)) throw notFound();
        if (enquiry.getStatus() == Enquiry.Status.CONVERTED_TO_ORDER) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This enquiry has already been converted to an order");
        }
        enquiry.setStatus(Enquiry.Status.RESPONDED);
        enquiry.setResponseMessage(request.message().trim());
        enquiry.setResponseDate(Instant.now());
        return EnquiryDto.from(enquiry);
    }

    private static EnquiryDto retry(Enquiry enquiry, EnquiryDto.Create request) {
        if ((enquiry.getProduct() != null && !enquiry.getProduct().getId().equals(request.productId()))
                || enquiry.getQuantity() != request.quantity().intValueExact() || !enquiry.getMessage().equals(request.message().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This request reference was already used for another enquiry");
        }
        return EnquiryDto.from(enquiry);
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Enquiry not found");
    }

    private static ResponseStatusException productNotFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
    }
}
