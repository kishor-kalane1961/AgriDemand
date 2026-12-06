package com.agridemand.backend.notification.service;

import com.agridemand.backend.enquiry.entity.Enquiry;
import com.agridemand.backend.notification.entity.UserNotification.Type;
import com.agridemand.backend.order.entity.PurchaseOrder;
import com.agridemand.backend.product.entity.Product;
import com.agridemand.backend.shop.entity.ShopProfile;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Component
public class NotificationEvents {
    record Alert(long userId, String key, Type type, String title, String message, String destination, Instant at) {}

    private final ApplicationEventPublisher publisher;

    public NotificationEvents(ApplicationEventPublisher publisher) {
        this.publisher = publisher;
    }

    public void enquiryReceived(Enquiry enquiry) {
        send(enquiry.getShop().getUser().getId(), "enquiry:" + enquiry.getId(), Type.ENQUIRY_RECEIVED,
                "New Inbound Farmer Enquiry", enquiry.getFarmer().getFullName() + " asked about "
                        + enquiry.getQuantity() + " " + enquiry.getUnit() + " of " + enquiry.getProductName() + ".",
                "/shop/enquiries");
    }

    public void orderReceived(PurchaseOrder order, String number) {
        send(order.getShop().getUser().getId(), "order-received:" + order.getId(), Type.ORDER_RECEIVED,
                "New Order Received #" + number, order.getFarmerName() + " placed an order for ₹" + order.getTotalAmount() + ".",
                "/shop/orders/" + order.getId());
    }

    public void orderUpdated(PurchaseOrder order, String number) {
        String status = order.getStatus().name().toLowerCase(Locale.ROOT);
        send(order.getFarmer().getId(), "order-status:" + order.getId() + ":" + status, Type.ORDER_STATUS,
                "Order Status Update #" + number, "Your order is " + status + ".", "/farmer/orders/" + order.getId());
    }

    public void shopReviewed(ShopProfile shop) {
        String status = shop.getVerificationStatus().name().toLowerCase(Locale.ROOT);
        send(shop.getUser().getId(), "shop-reviewed:" + shop.getId() + ":" + status, Type.SHOP_VERIFICATION,
                "Shop Verification Update", "Your shop verification was " + status + ".", "/shop/profile");
    }

    public void stockChanged(Product product, boolean wasLow) {
        if (wasLow || !lowStock(product)) return;
        send(product.getShop().getUser().getId(), "low-stock:" + product.getId() + ":" + UUID.randomUUID(), Type.LOW_STOCK,
                "Low Stock Alert: " + product.getName(), product.getAvailableQuantity() + " " + product.getUnit()
                        + " available. The low-stock threshold is " + product.getMinStockThreshold() + ".", "/shop/low-stock");
    }

    public static boolean lowStock(Product product) {
        return product.getAvailableQuantity() == 0 || product.getAvailableQuantity() <= product.getMinStockThreshold();
    }

    private void send(long id, String key, Type type, String title, String message, String destination) {
        publisher.publishEvent(new Alert(id, key, type, title, message, destination, Instant.now()));
    }
}
