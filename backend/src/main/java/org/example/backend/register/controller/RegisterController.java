
package org.example.backend.register.controller;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.example.backend.auth.CustomUserDetails;

import org.example.backend.register.dto.RegisterRequestDTO;
import org.example.backend.register.dto.AdminPasswordChangeRequestDTO;
import org.example.backend.register.dto.UserResponseDTO;
import org.example.backend.register.dto.CredentialChangeRequestDTO;
import org.example.backend.register.service.RegisterService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tea-shop/admin")
@RequiredArgsConstructor
public class RegisterController {

    private final RegisterService registerService;

    // ADD SUBADMIN
    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> registerNewUser(
            @Valid @RequestBody RegisterRequestDTO requestDTO) {

        registerService.registerUser(requestDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("SUBADMIN account created successfully");
    }

    // VIEW ALL ACTIVE USERS
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponseDTO>> getAllUsers() {

        return ResponseEntity.ok(
                registerService.getAllUsers()
        );
    }

    // VIEW INDIVIDUAL USER
    @GetMapping("/users/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDTO> getUserById(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                registerService.getUserById(userId)
        );
    }

    // DELETE SUBADMIN (SOFT DELETE)
    @DeleteMapping("/users/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteSubAdmin(
            @PathVariable Long userId) {

        registerService.deleteSubAdmin(userId);

        return ResponseEntity.ok(
                "SUBADMIN deleted successfully"
        );
    }

    // ADMIN CHANGES SUBADMIN PASSWORD
    @PutMapping("/users/{userId}/password")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> changeSubAdminPassword(
            @PathVariable Long userId,
            @Valid @RequestBody AdminPasswordChangeRequestDTO requestDTO) {

        registerService.changeSubAdminPassword(userId, requestDTO);

        return ResponseEntity.ok(
                "SUBADMIN password changed successfully"
        );
    }

    // ADMIN CHANGES SUBADMIN PIN
    @PutMapping("/users/{userId}/pin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> changeSubAdminPin(
            @PathVariable Long userId,
            @Valid @RequestBody CredentialChangeRequestDTO requestDTO) {

        registerService.changeSubAdminPin(
                userId,
                requestDTO.getNewPin()
        );

        return ResponseEntity.ok(
                "SUBADMIN PIN changed successfully"
        );
    }

    // ADMIN CHANGES OWN PASSWORD
    @PutMapping("/my-password")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> changeOwnPassword(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CredentialChangeRequestDTO requestDTO) {

        registerService.changeOwnPassword(
                userDetails.getId(),
                requestDTO.getOldPassword(),
                requestDTO.getNewPassword()
        );

        return ResponseEntity.ok(
                "Admin password changed successfully"
        );
    }

    // ADMIN CHANGES OWN PIN
    @PutMapping("/my-pin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> changeOwnPin(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CredentialChangeRequestDTO requestDTO) {

        registerService.changeOwnPin(
                userDetails.getId(),
                requestDTO.getOldPin(),
                requestDTO.getNewPin()
        );

        return ResponseEntity.ok(
                "Admin PIN changed successfully"
        );
    }
}
