package com.agridemand.backend.product.controller;

import com.agridemand.backend.product.service.CategoryService;
import com.agridemand.backend.product.service.CategoryService.CategoryResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class CategoryController {
    public record CategoryRequest(@NotBlank @Size(max = 100) String name) {
    }

    private final CategoryService categories;

    public CategoryController(CategoryService categories) {
        this.categories = categories;
    }

    @GetMapping({"/api/admin/categories", "/api/shop/categories", "/api/farmer/categories"})
    public List<CategoryResponse> list() {
        return categories.list();
    }

    @PostMapping("/api/admin/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse add(@Valid @RequestBody CategoryRequest request) {
        return categories.add(request.name());
    }

    @DeleteMapping("/api/admin/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        categories.delete(id);
    }
}
