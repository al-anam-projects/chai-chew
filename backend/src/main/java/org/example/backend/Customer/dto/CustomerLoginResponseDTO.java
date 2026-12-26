
package org.example.backend.Customer.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerLoginResponseDTO {

    private String token;

    private String accountType;

    private CustomerResponseDTO customer;
}
