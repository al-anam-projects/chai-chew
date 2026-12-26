
package org.example.backend.Customer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CustomerLoginRequestDTO {

    @NotBlank(message = "Phone number is required")
    @Pattern(
            regexp = "^\\d{10}$",
            message = "Phone number must contain exactly 10 digits"
    )
    private String phoneNumber;

    @NotBlank(message = "PIN is required")
    @Pattern(
            regexp = "^\\d{8}$",
            message = "PIN must contain exactly 8 digits"
    )
    private String pinNumber;
}
