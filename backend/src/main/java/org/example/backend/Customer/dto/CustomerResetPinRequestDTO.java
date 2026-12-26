package org.example.backend.Customer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CustomerResetPinRequestDTO {

    @NotBlank(message = "New PIN is required")
    @Pattern(
            regexp = "^\\d{8}$",
            message = "PIN must contain exactly 8 digits"
    )
    private String newPin;
}