package com.agridemand.backend.product.dto;

import com.agridemand.backend.product.entity.Product;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ProductResponse(
        Long id, String name, Long categoryId, String category, Long shopOwnerId,
        String shopName, String shopAddress, String shopCity, String shopDistrict, String shopState,
        String description, BigDecimal price, int availableQuantity, int minStockThreshold,
        String unit, LocalDate expiryDate, String image, String suitableCrops, String manufacturer,
        StockStatus status, ExpiryStatus expiryStatus) {

    public enum StockStatus { IN_STOCK, LOW_STOCK, OUT_OF_STOCK, EXPIRING_SOON }
    public enum ExpiryStatus { EXPIRED, WITHIN_30_DAYS, WITHIN_60_DAYS, CURRENT, NO_EXPIRY }

    public static ProductResponse from(Product product, LocalDate today) {
        var shop = product.getShop();
        var expiry = expiryStatus(product.getExpiryDate(), today);
        int quantity = product.getAvailableQuantity();
        StockStatus status = quantity == 0 ? StockStatus.OUT_OF_STOCK
                : quantity <= product.getMinStockThreshold() ? StockStatus.LOW_STOCK
                : expiry == ExpiryStatus.WITHIN_30_DAYS ? StockStatus.EXPIRING_SOON : StockStatus.IN_STOCK;
        return new ProductResponse(product.getId(), product.getName(), product.getCategory().getId(),
                product.getCategory().getName(), shop.getUser().getId(), shop.getShopName(),
                shop.getShopAddress(), shop.getCity(), shop.getDistrict(), shop.getState(),
                product.getDescription(), product.getPrice(), quantity, product.getMinStockThreshold(),
                product.getUnit(), product.getExpiryDate(), product.getImage(), product.getSuitableCrops(),
                product.getManufacturer(), status, expiry);
    }

    private static ExpiryStatus expiryStatus(LocalDate expiry, LocalDate today) {
        if (expiry == null) return ExpiryStatus.NO_EXPIRY;
        if (expiry.isBefore(today)) return ExpiryStatus.EXPIRED;
        if (!expiry.isAfter(today.plusDays(30))) return ExpiryStatus.WITHIN_30_DAYS;
        if (!expiry.isAfter(today.plusDays(60))) return ExpiryStatus.WITHIN_60_DAYS;
        return ExpiryStatus.CURRENT;
    }
}
