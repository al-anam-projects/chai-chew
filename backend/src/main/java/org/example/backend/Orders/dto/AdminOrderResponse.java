
package org.example.backend.Orders.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class AdminOrderResponse {

    private Long id;

    // =========================================
    // BILL AND TRACKING
    // =========================================

    private String billNumber;

    private String trackingId;

    // =========================================
    // CUSTOMER DETAILS
    // =========================================

    private String customerName;

    private String phoneNumber;

    private String orderSource;

    // =========================================
    // ORDER AMOUNTS
    // =========================================

    private BigDecimal totalSellingAmount;

    private BigDecimal totalPreparingCost;

    private BigDecimal estimatedProfit;

    // =========================================
    // ORDER STATUS
    // =========================================

    private String orderStatus;

    private String paymentStatus;

    // =========================================
    // REFUND DETAILS
    // =========================================

    private BigDecimal refundAmount;

    private String refundReason;

    private LocalDateTime refundedAt;

    // =========================================
    // CANCELLATION DETAILS
    // =========================================

    private LocalDateTime cancelledAt;

    // =========================================
    // PREPARATION DETAILS
    // =========================================

    private Integer estimatedPreparationMinutes;

    private LocalDateTime estimatedReadyAt;

    // =========================================
    // TIMESTAMPS
    // =========================================

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // =========================================
    // ORDER ITEMS
    // =========================================

    private List<AdminOrderItemResponse> items;

    // =========================================
    // ADMIN ORDER ITEM RESPONSE
    // =========================================

    @Data
    @Builder
    public static class AdminOrderItemResponse {

        private Long productId;

        private String productName;

        private Integer quantity;

        private BigDecimal sellingPrice;

        private BigDecimal preparingCost;

        private BigDecimal lineSellingTotal;

        private BigDecimal linePreparingTotal;

        private BigDecimal lineProfit;
    }
}
