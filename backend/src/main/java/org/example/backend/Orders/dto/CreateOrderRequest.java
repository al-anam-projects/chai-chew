
package org.example.backend.Orders.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.Data;

import java.util.List;

@Data
public class CreateOrderRequest {

    // Optional for guest orders
    @Size(
            max = 100,
            message = "Customer name cannot exceed 100 characters"
    )
    private String customerName;

    // Optional for guest orders
    @Pattern(
            regexp = "^$|^[0-9]{10}$",
            message = "Phone number must contain exactly 10 digits"
    )
    private String phoneNumber;

    // At least one item is required
    @NotEmpty(message = "Order must contain at least one item")
    @Valid
    private List<OrderItemRequest> items;
}
