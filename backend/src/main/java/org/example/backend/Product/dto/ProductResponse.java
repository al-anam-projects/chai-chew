
package org.example.backend.Product.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.example.backend.Product.entity.Product.DiscountType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponse {

    private Long id;

    // BASIC DETAILS

    private String productName;

    private Long categoryId;

    private String categoryName;

    private String description;

    private String aiDescription;

    // PRICING

    private BigDecimal preparingCost;

    private BigDecimal sellingCost;

    // DISCOUNT

    private DiscountType discountType;

    private BigDecimal discountValue;

    private LocalDateTime discountStartDate;

    private LocalDateTime discountEndDate;

    private BigDecimal finalPrice;

    private boolean discountActive;

    // PRODUCT IMAGES

    private String mainImageUrl;

    private String mainImagePublicId;

    private String secondImageUrl;

    private String secondImagePublicId;

    private String thirdImageUrl;

    private String thirdImagePublicId;

    // PRODUCT INFORMATION

    private String ingredients;

    private String tasteProfile;

    private String servingSize;

    private Integer preparationTimeMinutes;

    private String dietaryInformation;

    // STATUS

    private Boolean active;

    private Boolean available;

    private Integer displayOrder;

    // TIMESTAMPS

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
