
package org.example.backend.Orders.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.example.backend.Orders.entity.OrderStatus;

@Data
public class UpdateOrderStatusRequest {

    @NotNull(message = "Order status is required")
    private OrderStatus orderStatus;
}
