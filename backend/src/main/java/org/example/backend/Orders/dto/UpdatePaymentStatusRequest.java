
package org.example.backend.Orders.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.example.backend.Orders.entity.PaymentStatus;

@Data
public class UpdatePaymentStatusRequest {

    @NotNull(message = "Payment status is required")
    private PaymentStatus paymentStatus;
}
