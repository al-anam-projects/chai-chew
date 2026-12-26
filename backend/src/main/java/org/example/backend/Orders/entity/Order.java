
package org.example.backend.Orders.entity;

import jakarta.persistence.*;
import lombok.*;

import org.example.backend.Customer.entity.Customer;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "orders",
        indexes = {
                @Index(name = "idx_order_customer", columnList = "customer_id"),
                @Index(name = "idx_order_status", columnList = "order_status"),
                @Index(name = "idx_order_payment_status", columnList = "payment_status"),
                @Index(name = "idx_order_created_at", columnList = "created_at"),
                @Index(name = "idx_order_tracking_id", columnList = "tracking_id"),
                @Index(name = "idx_order_cancelled_at", columnList = "cancelled_at")
        },
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_order_tracking_id",
                        columnNames = "tracking_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =========================================
    // TRACKING INFORMATION
    // =========================================

    @Column(
            name = "tracking_id",
            nullable = false,
            unique = true,
            length = 50
    )
    private String trackingId;

    // =========================================
    // CUSTOMER RELATIONSHIP
    // NULL FOR GUEST ORDERS
    // =========================================

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = true)
    private Customer customer;

    @Column(name = "bill_number", nullable = false, unique = true, length = 80)
    private String billNumber;

    // =========================================
    // CUSTOMER DETAILS SNAPSHOT
    // =========================================

    @Column(name = "customer_name", length = 100)
    private String customerName;

    @Column(name = "phone_number", length = 10)
    private String phoneNumber;

    // =========================================
    // ORDER SOURCE
    // =========================================

    @Enumerated(EnumType.STRING)
    @Column(name = "order_source", nullable = false, length = 20)
    @Builder.Default
    private OrderSource orderSource = OrderSource.QR;

    // =========================================
    // ORDER FINANCIAL CALCULATIONS
    // =========================================

    @Column(
            name = "total_selling_amount",
            nullable = false,
            precision = 12,
            scale = 2
    )
    @Builder.Default
    private BigDecimal totalSellingAmount = BigDecimal.ZERO;

    // =========================================
    // INTERNAL BUSINESS DATA
    // =========================================

    @Column(
            name = "total_preparing_cost",
            nullable = false,
            precision = 12,
            scale = 2
    )
    @Builder.Default
    private BigDecimal totalPreparingCost = BigDecimal.ZERO;

    @Column(
            name = "estimated_profit",
            nullable = false,
            precision = 12,
            scale = 2
    )
    @Builder.Default
    private BigDecimal estimatedProfit = BigDecimal.ZERO;

    // =========================================
    // PREPARATION TIME
    // =========================================

    @Column(name = "estimated_preparation_minutes")
    private Integer estimatedPreparationMinutes;

    @Column(name = "estimated_ready_at")
    private LocalDateTime estimatedReadyAt;

    // =========================================
    // ORDER STATUS
    // =========================================

    @Enumerated(EnumType.STRING)
    @Column(name = "order_status", nullable = false, length = 30)
    @Builder.Default
    private OrderStatus orderStatus = OrderStatus.ACCEPTED;

    // =========================================
    // PAYMENT STATUS
    // =========================================

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 30)
    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    // =========================================
    // CANCELLATION DETAILS
    // =========================================

    @Column(
            name = "cancellation_reason",
            columnDefinition = "TEXT"
    )
    private String cancellationReason;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    // =========================================
    // REFUND DETAILS
    // =========================================

    @Column(
            name = "refund_amount",
            nullable = false,
            precision = 12,
            scale = 2
    )
    @Builder.Default
    private BigDecimal refundAmount = BigDecimal.ZERO;

    @Column(
            name = "refund_reason",
            columnDefinition = "TEXT"
    )
    private String refundReason;

    @Column(name = "refunded_at")
    private LocalDateTime refundedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "refund_method", length = 30)
    private RefundMethod refundMethod;

    // =========================================
    // ORDER ITEMS
    // =========================================

    @OneToMany(
            mappedBy = "order",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    // =========================================
    // TIMESTAMPS
    // =========================================

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    @Column(
            name = "updated_at",
            nullable = false
    )
    private LocalDateTime updatedAt;

    // =========================================
    // ADD ORDER ITEM
    // =========================================

    public void addItem(OrderItem item) {
        items.add(item);
        item.setOrder(this);
    }

    // =========================================
    // REMOVE ORDER ITEM
    // =========================================

    public void removeItem(OrderItem item) {
        items.remove(item);
        item.setOrder(null);
    }

    // =========================================
    // BEFORE INSERT
    // =========================================

    @PrePersist
    protected void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;

        if (totalSellingAmount == null) {
            totalSellingAmount = BigDecimal.ZERO;
        }

        if (totalPreparingCost == null) {
            totalPreparingCost = BigDecimal.ZERO;
        }

        if (estimatedProfit == null) {
            estimatedProfit = BigDecimal.ZERO;
        }

        if (refundAmount == null) {
            refundAmount = BigDecimal.ZERO;
        }

        if (orderStatus == null) {
            orderStatus = OrderStatus.ACCEPTED;
        }

        if (paymentStatus == null) {
            paymentStatus = PaymentStatus.UNPAID;
        }

        if (orderSource == null) {
            orderSource = OrderSource.QR;
        }

        if (items == null) {
            items = new ArrayList<>();
        }
    }

    // =========================================
    // BEFORE UPDATE
    // =========================================

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
