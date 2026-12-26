package org.example.backend.Orders.entity;

import jakarta.persistence.*;
import lombok.*;

import org.example.backend.Product.entity.Product;

import java.math.BigDecimal;

@Entity
@Table(
        name = "order_items",
        indexes = {
                @Index(name = "idx_order_item_order", columnList = "order_id"),
                @Index(name = "idx_order_item_product", columnList = "product_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // PARENT ORDER

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "order_id",
            nullable = false
    )
    private Order order;


    // ORIGINAL PRODUCT REFERENCE

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "product_id",
            nullable = false
    )
    private Product product;


    // PRODUCT SNAPSHOT

    @Column(
            name = "product_id_snapshot",
            nullable = false
    )
    private Long productIdSnapshot;


    @Column(
            name = "product_name",
            nullable = false,
            length = 150
    )
    private String productName;


    // ORDERED QUANTITY

    @Column(
            name = "quantity",
            nullable = false
    )
    private Integer quantity;


    // SELLING PRICE SNAPSHOT

    @Column(
            name = "selling_price",
            nullable = false,
            precision = 10,
            scale = 2
    )
    private BigDecimal sellingPrice;


    // PREPARING COST SNAPSHOT
    // INTERNAL BUSINESS DATA

    @Column(
            name = "preparing_cost",
            nullable = false,
            precision = 10,
            scale = 2
    )
    private BigDecimal preparingCost;


    // PREPARATION TIME SNAPSHOT

    @Column(name = "preparation_time_minutes")
    private Integer preparationTimeMinutes;


    // LINE SELLING TOTAL

    @Column(
            name = "line_selling_total",
            nullable = false,
            precision = 12,
            scale = 2
    )
    private BigDecimal lineSellingTotal;


    // LINE PREPARING COST TOTAL

    @Column(
            name = "line_preparing_total",
            nullable = false,
            precision = 12,
            scale = 2
    )
    private BigDecimal linePreparingTotal;


    // LINE PROFIT

    @Column(
            name = "line_profit",
            nullable = false,
            precision = 12,
            scale = 2
    )
    private BigDecimal lineProfit;

}