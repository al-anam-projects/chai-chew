
package org.example.backend.register.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CredentialChangeRequestDTO {

    private String oldPassword;

    @Size(min = 8, max = 100,
            message = "Password must contain 8 to 100 characters")
    private String newPassword;

    private String oldPin;

    @Pattern(regexp = "^\\d{4,8}$",
            message = "New PIN must contain 4 to 8 digits")
    private String newPin;
}
