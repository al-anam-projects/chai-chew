
package org.example.backend.Orders.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class CustomerOrderResponse {

    private Long id;

    // Customer-facing bill number
    private String billNumber;

    // =========================================
    // ORDER AMOUNT
    // =========================================

    private BigDecimal totalSellingAmount;

    // =========================================
    // ORDER STATUS
    // =========================================

    private String orderStatus;

    private String paymentStatus;

    // =========================================
    // REFUND INFORMATION
    // =========================================

    private BigDecimal refundAmount;

    private LocalDateTime refundedAt;

    // =========================================
    // PREPARATION INFORMATION
    // =========================================

    private Integer estimatedPreparationMinutes;

    private LocalDateTime estimatedReadyAt;

    // =========================================
    // ORDER TIMESTAMPS
    // =========================================

    private LocalDateTime createdAt;

    private LocalDateTime cancelledAt;

    // =========================================
    // ORDER ITEMS
    // =========================================

    private List<CustomerOrderItemResponse> items;

    // =========================================
    // CUSTOMER ORDER ITEM
    // =========================================

    @Data
    @Builder
    public static class CustomerOrderItemResponse {

        private Long productId;

        private String productName;

        private Integer quantity;

        private BigDecimal sellingPrice;

        private BigDecimal lineSellingTotal;
    }
}
