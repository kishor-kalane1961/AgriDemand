package com.agridemand.backend.order.repository;

import com.agridemand.backend.order.entity.PurchaseOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<PurchaseOrder, Long> {
    List<PurchaseOrder> findByFarmerEmailOrderByCreatedAtDescIdDesc(String email);
    List<PurchaseOrder> findByShopUserEmailOrderByCreatedAtDescIdDesc(String email);
    List<PurchaseOrder> findAllByOrderByCreatedAtDescIdDesc();
    List<PurchaseOrder> findByShopUserEmailAndStatusOrderByCreatedAtDescIdDesc(String email, PurchaseOrder.Status status);
    Optional<PurchaseOrder> findByIdAndFarmerEmail(Long id, String email);
    Optional<PurchaseOrder> findByIdAndShopUserEmail(Long id, String email);
    Optional<PurchaseOrder> findByFarmerEmailAndRequestKey(String email, String requestKey);
    Optional<PurchaseOrder> findByEnquiryId(Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from PurchaseOrder o where o.id = :id")
    Optional<PurchaseOrder> findForUpdate(@Param("id") Long id);

    @Query("""
            select coalesce(sum(i.quantity), 0) from OrderItem i
            where i.product.id = :id and i.order.status not in :terminal
            """)
    long activeQuantity(@Param("id") Long id, @Param("terminal") List<PurchaseOrder.Status> terminal);
}
