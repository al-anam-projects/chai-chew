
package org.example.backend.Orders.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Max;

import lombok.Data;

@Data
public class UpdatePreparationEstimateRequest {

    @NotNull(message = "Preparation time is required")
    @PositiveOrZero(message = "Preparation time cannot be negative")
    @Max(value = 240, message = "Preparation time cannot exceed 240 minutes")
    private Integer estimatedPreparationMinutes;
}
