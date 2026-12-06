package com.agridemand.backend.requirement.service;

import com.agridemand.backend.product.repository.ProductCategoryRepository;
import com.agridemand.backend.requirement.dto.RequirementDto;
import com.agridemand.backend.requirement.dto.RequirementDto.Quote;
import com.agridemand.backend.requirement.entity.FarmerRequirement;
import com.agridemand.backend.requirement.repository.FarmerRequirementRepository;
import com.agridemand.backend.requirement.repository.RequirementResponseRepository;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class RequirementService {
    private final FarmerRequirementRepository requirements;
    private final RequirementResponseRepository responses;
    private final ProductCategoryRepository categories;
    private final UserRepository users;

    public RequirementService(FarmerRequirementRepository requirements, RequirementResponseRepository responses,
                              ProductCategoryRepository categories, UserRepository users) {
        this.requirements = requirements;
        this.responses = responses;
        this.categories = categories;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<RequirementDto> list(String email) {
        return requirements.findByFarmerEmailOrderByCreatedAtDescIdDesc(email).stream().map(RequirementDto::from).toList();
    }

    @Transactional
    public RequirementDto add(String email, RequirementDto.Create request) {
        var category = categories.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an existing category"));
        var requirement = new FarmerRequirement();
        requirement.setFarmer(users.findByEmail(email).orElseThrow());
        requirement.setCategory(category.getName());
        requirement.setProductCategory(category);
        requirement.setProduct(request.product().trim());
        requirement.setRequiredQuantity(request.requiredQuantity());
        requirement.setUnit(request.unit().trim());
        requirement.setRequiredDate(request.requiredDate());
        requirement.setCrop(request.crop().trim());
        requirement.setAdditionalMessage(request.additionalMessage() == null ? null : request.additionalMessage().trim());
        return RequirementDto.from(requirements.save(requirement));
    }

    @Transactional(readOnly = true)
    public List<Quote> quotes(String email, Long id) {
        var requirement = requirements.findByIdAndFarmerEmail(id, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Requirement not found"));
        return responses.findByRequirementIdOrderByCreatedAtDesc(requirement.getId()).stream().map(Quote::from).toList();
    }
}
