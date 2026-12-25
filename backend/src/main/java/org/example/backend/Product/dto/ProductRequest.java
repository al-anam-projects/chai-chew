
package org.example.backend.Product.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.example.backend.Product.entity.Product.DiscountType;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductRequest {

    // PRODUCT BASIC DETAILS

    @NotBlank(message = "Product name is required")
    @Size(max = 150, message = "Product name cannot exceed 150 characters")
    private String productName;

    @NotNull(message = "Category is required")
    private Long categoryId;

    private String description;

    // AI DESCRIPTION

    private String aiDescription;

    // PRODUCT PRICING

    @NotNull(message = "Preparing cost is required")
    @DecimalMin(value = "0.00", message = "Preparing cost cannot be negative")
    private BigDecimal preparingCost;

    @NotNull(message = "Selling cost is required")
    @DecimalMin(value = "0.00", message = "Selling cost cannot be negative")
    private BigDecimal sellingCost;

    // DISCOUNT INFORMATION

    private DiscountType discountType;

    @DecimalMin(value = "0.00", message = "Discount value cannot be negative")
    private BigDecimal discountValue;

    private LocalDateTime discountStartDate;

    private LocalDateTime discountEndDate;

    // PRODUCT INFORMATION

    private String ingredients;

    @Size(max = 100)
    private String tasteProfile;

    @Size(max = 100)
    private String servingSize;

    @Min(value = 0, message = "Preparation time cannot be negative")
    private Integer preparationTimeMinutes;

    private String dietaryInformation;

    // PRODUCT STATUS

    private Boolean active;

    private Boolean available;

    @Min(value = 0, message = "Display order cannot be negative")
    private Integer displayOrder;
}
