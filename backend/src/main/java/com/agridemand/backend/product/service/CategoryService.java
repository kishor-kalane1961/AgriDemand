package com.agridemand.backend.product.service;

import com.agridemand.backend.product.entity.ProductCategory;
import com.agridemand.backend.product.repository.ProductCategoryRepository;
import com.agridemand.backend.product.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {
    public record CategoryResponse(Long id, String name, long productCount) {
    }

    private final ProductCategoryRepository categories;
    private final ProductRepository products;

    public CategoryService(ProductCategoryRepository categories, ProductRepository products) {
        this.categories = categories;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        var counts = products.countByCategory().stream().collect(Collectors.toMap(
                ProductRepository.CategoryCount::getCategoryId, ProductRepository.CategoryCount::getProductCount));
        return categories.findAllByOrderByNameAsc().stream()
                .map(category -> new CategoryResponse(category.getId(), category.getName(), counts.getOrDefault(category.getId(), 0L)))
                .toList();
    }

    @Transactional
    public CategoryResponse add(String name) {
        String trimmed = name.trim();
        if (categories.existsByNameIgnoreCase(trimmed)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A category with this name already exists");
        }
        var category = new ProductCategory();
        category.setName(trimmed);
        category = categories.save(category);
        return new CategoryResponse(category.getId(), category.getName(), 0);
    }

    @Transactional
    public void delete(Long id) {
        var category = categories.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        if (products.existsByCategoryId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This category is used by products");
        }
        categories.delete(category);
    }
}
