
package org.example.backend.Product.entity;

import jakarta.persistence.*;
import lombok.*;

import org.example.backend.Category.entity.Category;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "products",
        indexes = {
                @Index(name = "idx_product_category", columnList = "category_id"),
                @Index(name = "idx_product_active", columnList = "active"),
                @Index(name = "idx_product_available", columnList = "available")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // PRODUCT BASIC DETAILS

    @Column(nullable = false, length = 150)
    private String productName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(columnDefinition = "TEXT")
    private String description;

    // AI DESCRIPTION

    @Column(columnDefinition = "TEXT")
    private String aiDescription;

    // PRODUCT PRICING

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal preparingCost;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal sellingCost;

    // FUTURE DISCOUNT SUPPORT

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private DiscountType discountType;

    @Column(precision = 10, scale = 2)
    private BigDecimal discountValue;

    private LocalDateTime discountStartDate;

    private LocalDateTime discountEndDate;

    // MAIN PRODUCT IMAGE - IMAGE 1

    @Column(length = 500)
    private String mainImageUrl;

    @Column(length = 255)
    private String mainImagePublicId;

    // ADDITIONAL PRODUCT IMAGE - IMAGE 2

    @Column(length = 500)
    private String secondImageUrl;

    @Column(length = 255)
    private String secondImagePublicId;

    // ADDITIONAL PRODUCT IMAGE - IMAGE 3

    @Column(length = 500)
    private String thirdImageUrl;

    @Column(length = 255)
    private String thirdImagePublicId;

    // PRODUCT INFORMATION

    @Column(columnDefinition = "TEXT")
    private String ingredients;

    @Column(length = 100)
    private String tasteProfile;

    @Column(length = 100)
    private String servingSize;

    private Integer preparationTimeMinutes;

    @Column(columnDefinition = "TEXT")
    private String dietaryInformation;

    // PRODUCT STATUS

    @Column(nullable = false)
    @Builder.Default
    private Boolean active = true;

    @Column(nullable = false)
    @Builder.Default
    private Boolean available = true;

    @Column(nullable = false)
    @Builder.Default
    private Integer displayOrder = 0;

    // TIMESTAMPS

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {

        updatedAt = LocalDateTime.now();
    }

    // DISCOUNT TYPE

    public enum DiscountType {
        PERCENTAGE,
        FIXED
    }
}
