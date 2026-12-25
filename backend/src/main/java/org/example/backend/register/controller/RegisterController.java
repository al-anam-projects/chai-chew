
package org.example.backend.register.controller;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.example.backend.register.dto.RegisterRequestDTO;
import org.example.backend.register.dto.AdminPasswordChangeRequestDTO;
import org.example.backend.register.service.RegisterService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tea-shop/admin")
@RequiredArgsConstructor
public class RegisterController {

    private final RegisterService registerService;

    // REGISTER SUBADMIN
    @PostMapping("/register")
    public ResponseEntity<String> registerNewUser(
            @Valid @RequestBody RegisterRequestDTO requestDTO) {

        registerService.registerUser(requestDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body("SUBADMIN account created successfully");
    }

    // ADMIN CHANGES SUBADMIN PASSWORD
    @PutMapping("/users/{userId}/password")
    public ResponseEntity<String> changeSubAdminPassword(
            @PathVariable Long userId,
            @Valid @RequestBody AdminPasswordChangeRequestDTO requestDTO) {

        registerService.changeSubAdminPassword(userId, requestDTO);

        return ResponseEntity
                .ok("SUBADMIN password changed successfully");
    }
}
