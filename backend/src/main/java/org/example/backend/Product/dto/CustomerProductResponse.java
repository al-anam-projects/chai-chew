
package org.example.backend.Product.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.example.backend.Product.entity.Product.DiscountType;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerProductResponse {

    private Long id;

    private String productName;

    private Long categoryId;

    private String categoryName;

    private String description;

    // CUSTOMER SELLING PRICE

    private BigDecimal sellingCost;

    private BigDecimal finalPrice;

    // ACTIVE DISCOUNT

    private boolean discountActive;

    private DiscountType discountType;

    private BigDecimal discountValue;

    // PRODUCT IMAGES

    private String mainImageUrl;

    private String secondImageUrl;

    private String thirdImageUrl;

    // PRODUCT INFORMATION

    private String ingredients;

    private String tasteProfile;

    private String servingSize;

    private Integer preparationTimeMinutes;

    private String dietaryInformation;
}
