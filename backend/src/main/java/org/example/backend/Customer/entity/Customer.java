
package org.example.backend.Customer.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "customers",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_customer_phone",
                        columnNames = "phone_number"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            name = "customer_name",
            nullable = false,
            length = 100
    )
    private String customerName;

    @Column(
            name = "phone_number",
            nullable = false,
            unique = true,
            length = 10
    )
    private String phoneNumber;

    @Column(
            name = "pin_number",
            nullable = false,
            length = 255
    )
    private String pinNumber;

    // Every customer account automatically gets CUSTOMER role
    @Column(
            name = "role",
            nullable = false,
            length = 30
    )
    @Builder.Default
    private String role = "CUSTOMER";

    @Column(nullable = false)
    @Builder.Default
    private Boolean active = true;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    @Column(
            name = "updated_at",
            nullable = false
    )
    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;

        if (active == null) {
            active = true;
        }

        // Enforce CUSTOMER role for every new customer
        role = "CUSTOMER";
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();

        // Prevent role modification
        role = "CUSTOMER";
    }
}
