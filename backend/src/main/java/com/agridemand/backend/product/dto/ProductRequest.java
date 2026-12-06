package com.agridemand.backend.product.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ProductRequest(
        @NotBlank @Size(max = 150) String name,
        @NotNull @Positive Long categoryId,
        @Positive Long shopOwnerId,
        @Size(max = 2000) String description,
        @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal price,
        @NotNull @PositiveOrZero @Max(2147483647) @Digits(integer = 10, fraction = 0) BigDecimal availableQuantity,
        @NotNull @PositiveOrZero @Max(2147483647) @Digits(integer = 10, fraction = 0) BigDecimal minStockThreshold,
        @NotBlank @Size(max = 40) String unit,
        LocalDate expiryDate,
        @Size(max = 1000) String image,
        @Size(max = 500) String suitableCrops,
        @Size(max = 150) String manufacturer) {
}
