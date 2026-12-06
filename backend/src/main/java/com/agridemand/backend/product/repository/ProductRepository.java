package com.agridemand.backend.product.repository;

import com.agridemand.backend.product.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    @Query("""
            select p from Product p join fetch p.category join fetch p.shop s join fetch s.user
            order by p.name, p.id
            """)
    List<Product> listCatalog();

    @Query("""
            select p from Product p join fetch p.category join fetch p.shop s join fetch s.user u
            where u.email = :email order by p.name, p.id
            """)
    List<Product> listByOwner(@Param("email") String email);

    @Query("""
            select p from Product p join fetch p.category join fetch p.shop s join fetch s.user u
            where u.enabled = true and (p.expiryDate is null or p.expiryDate >= :today)
            order by p.name, p.id
            """)
    List<Product> listBrowsable(@Param("today") LocalDate today);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findForUpdate(@Param("id") Long id);

    boolean existsByCategoryId(Long categoryId);

    @Query("select p.category.id as categoryId, count(p) as productCount from Product p group by p.category.id")
    List<CategoryCount> countByCategory();

    @Query("""
            select p.id as id, p.name as name, p.expiryDate as expiryDate, p.shop.user.id as ownerId
            from Product p where p.shop.user.email = :email and p.availableQuantity > 0
            and p.expiryDate <= :deadline order by p.id
            """)
    List<ExpiryAlert> expiryAlerts(@Param("email") String email, @Param("deadline") LocalDate deadline);

    interface ExpiryAlert {
        Long getId();
        String getName();
        LocalDate getExpiryDate();
        Long getOwnerId();
    }

    interface CategoryCount {
        Long getCategoryId();
        long getProductCount();
    }
}
