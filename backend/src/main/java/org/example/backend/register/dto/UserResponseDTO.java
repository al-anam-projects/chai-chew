
package org.example.backend.register.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import org.example.backend.register.entity.UserRole;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class UserResponseDTO {

    private Long id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private UserRole role;
    private LocalDateTime createdAt;
}
