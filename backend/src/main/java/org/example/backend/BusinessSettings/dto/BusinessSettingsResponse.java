
package org.example.backend.BusinessSettings.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BusinessSettingsResponse {

    private Long id;

    private String businessName;

    private String logoUrl;

    private String logoPublicId;

    private String ownerName;

    private String phone;

    private String alternatePhone;

    private String email;

    private String address;

    private String city;

    private String state;

    private String pincode;

    private String gstNumber;

    private String currency;

    private String invoicePrefix;

    private String billFooter;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
