
package org.example.backend.BusinessSettings.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BusinessSettingsRequest {

    @NotBlank(message = "Business name is required")
    @Size(max = 150)
    private String businessName;

    @Size(max = 150)
    private String ownerName;

    @NotBlank(message = "Phone number is required")
    @Size(max = 20)
    private String phone;

    @Size(max = 20)
    private String alternatePhone;

    @Email(message = "Please provide a valid email address")
    @Size(max = 150)
    private String email;

    private String address;

    @Size(max = 100)
    private String city;

    @Size(max = 100)
    private String state;

    @Size(max = 10)
    private String pincode;

    @Size(max = 20)
    private String gstNumber;

    @Size(max = 10)
    private String currency;

    @NotBlank(message = "Invoice prefix is required")
    @Size(max = 20)
    private String invoicePrefix;

    private String billFooter;
}
