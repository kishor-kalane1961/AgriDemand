package com.agridemand.backend.requirement.controller;

import com.agridemand.backend.requirement.dto.RequirementDto;
import com.agridemand.backend.requirement.service.RequirementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/farmer/requirements")
public class RequirementController {
    private final RequirementService requirements;

    public RequirementController(RequirementService requirements) {
        this.requirements = requirements;
    }

    @GetMapping
    public List<RequirementDto> list(Authentication auth) {
        return requirements.list(auth.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RequirementDto add(Authentication auth, @Valid @RequestBody RequirementDto.Create request) {
        return requirements.add(auth.getName(), request);
    }

    @GetMapping("/{id}/responses")
    public List<RequirementDto.Quote> quotes(Authentication auth, @PathVariable Long id) {
        return requirements.quotes(auth.getName(), id);
    }
}
