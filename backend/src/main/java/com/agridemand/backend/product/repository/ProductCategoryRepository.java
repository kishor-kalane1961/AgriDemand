package com.agridemand.backend.product.repository;

import com.agridemand.backend.product.entity.ProductCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {
    boolean existsByNameIgnoreCase(String name);
    List<ProductCategory> findAllByOrderByNameAsc();
}
