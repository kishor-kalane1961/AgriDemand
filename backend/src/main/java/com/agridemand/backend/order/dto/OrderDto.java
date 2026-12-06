package com.agridemand.backend.order.dto;

import com.agridemand.backend.order.entity.PurchaseOrder;
import com.agridemand.backend.order.entity.PurchaseOrder.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderDto(Long id, String orderNumber, Long enquiryId, String farmerName, String farmerPhone,
                       String shopName, List<Item> items, BigDecimal subtotal, BigDecimal deliveryFee,
                       BigDecimal totalAmount, Instant orderDate, Status status, Delivery deliveryType,
                       String deliveryAddress, PaymentMethod paymentMethod, PaymentStatus paymentStatus,
                       List<TrackingStep> trackingSteps) {
    public record Create(@NotNull @Positive Long productId,
                         @NotNull @Positive @Max(2147483647) @Digits(integer = 10, fraction = 0) BigDecimal quantity,
                         @NotNull Delivery deliveryType, @Size(max = 600) String deliveryAddress,
                         @NotNull PaymentMethod paymentMethod, @NotNull UUID requestKey) {
    }

    public record UpdateStatus(@NotNull Status status) {
    }

    public record Item(Long productId, String productName, String category, int quantity, String unit,
                       BigDecimal unitPrice, BigDecimal total) {
    }

    public record TrackingStep(Status status, Instant recordedAt) {
    }

    public static OrderDto from(PurchaseOrder order) {
        return new OrderDto(order.getId(), "AGRI-ORD-" + order.getId(),
                order.getEnquiry() == null ? null : order.getEnquiry().getId(), order.getFarmerName(),
                order.getFarmerPhone(), order.getShopName(), order.getItems().stream()
                        .map(item -> new Item(item.getOriginalProductId(), item.getProductName(), item.getCategory(),
                                item.getQuantity(), item.getUnit(), item.getUnitPrice(), item.getLineTotal())).toList(),
                order.getSubtotal(), order.getDeliveryFee(), order.getTotalAmount(), order.getCreatedAt(),
                order.getStatus(), order.getDeliveryType(), order.getDeliveryAddress(), order.getPaymentMethod(),
                order.getPaymentStatus(), order.getTracking().stream()
                        .map(step -> new TrackingStep(step.getStatus(), step.getRecordedAt())).toList());
    }
}
