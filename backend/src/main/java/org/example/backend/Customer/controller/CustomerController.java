
package org.example.backend.Customer.controller;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.example.backend.Customer.dto.CustomerCreateRequestDTO;
import org.example.backend.Customer.dto.CustomerLoginRequestDTO;
import org.example.backend.Customer.dto.CustomerLoginResponseDTO;
import org.example.backend.Customer.dto.CustomerResponseDTO;
import org.example.backend.Customer.dto.CustomerUpdateRequestDTO;
import org.example.backend.Customer.dto.CustomerResetPinRequestDTO;

import org.example.backend.Customer.service.CustomerService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tea-shop")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    // ADMIN - CREATE CUSTOMER
    @PostMapping("/admin/customers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CustomerResponseDTO> createCustomer(
            @Valid @RequestBody CustomerCreateRequestDTO request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(customerService.createCustomer(request));
    }

    // ADMIN - GET ALL CUSTOMERS
    @GetMapping("/admin/customers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CustomerResponseDTO>> getAllCustomers() {

        return ResponseEntity.ok(
                customerService.getAllCustomers()
        );
    }

    // ADMIN - GET CUSTOMER BY ID
    @GetMapping("/admin/customers/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CustomerResponseDTO> getCustomerById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                customerService.getCustomerById(id)
        );
    }

    // ADMIN - UPDATE CUSTOMER
    @PutMapping("/admin/customers/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CustomerResponseDTO> updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody CustomerUpdateRequestDTO request) {

        return ResponseEntity.ok(
                customerService.updateCustomer(id, request)
        );
    }

    // ADMIN - RESET CUSTOMER PIN
    @PatchMapping("/admin/customers/{id}/reset-pin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CustomerResponseDTO> resetCustomerPin(
            @PathVariable Long id,
            @Valid @RequestBody CustomerResetPinRequestDTO request) {

        return ResponseEntity.ok(
                customerService.resetCustomerPin(id, request)
        );
    }

    // ADMIN - ACTIVATE / DEACTIVATE CUSTOMER
    @PatchMapping("/admin/customers/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CustomerResponseDTO> updateCustomerStatus(
            @PathVariable Long id,
            @RequestParam Boolean active) {

        return ResponseEntity.ok(
                customerService.updateCustomerStatus(id, active)
        );
    }

    // CUSTOMER - LOGIN
    @PostMapping("/customer/auth/login")
    public ResponseEntity<CustomerLoginResponseDTO> login(
            @Valid @RequestBody CustomerLoginRequestDTO request) {

        return ResponseEntity.ok(
                customerService.login(request)
        );
    }

    // CUSTOMER - GET OWN PROFILE
    @GetMapping("/customer/auth/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerResponseDTO> getMyProfile(
            @AuthenticationPrincipal(expression = "id") Long customerId) {

        return ResponseEntity.ok(
                customerService.getMyProfile(customerId)
        );
    }
}
