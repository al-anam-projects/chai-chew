
package org.example.backend.BusinessSettings.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.backend.BusinessSettings.dto.BusinessSettingsRequest;
import org.example.backend.BusinessSettings.dto.BusinessSettingsResponse;
import org.example.backend.BusinessSettings.service.BusinessSettingsService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/tea-shop/admin/business-settings")
@RequiredArgsConstructor
public class BusinessSettingsController {

    private final BusinessSettingsService businessSettingsService;

    // CREATE BUSINESS SETTINGS
    @PostMapping
    public ResponseEntity<BusinessSettingsResponse> createBusinessSettings(
            @Valid @RequestBody BusinessSettingsRequest request) {

        BusinessSettingsResponse response =
                businessSettingsService.createBusinessSettings(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET BUSINESS SETTINGS
    @GetMapping
    public ResponseEntity<BusinessSettingsResponse> getBusinessSettings() {

        BusinessSettingsResponse response =
                businessSettingsService.getBusinessSettings();

        return ResponseEntity.ok(response);
    }

    // UPDATE BUSINESS SETTINGS
    @PutMapping
    public ResponseEntity<BusinessSettingsResponse> updateBusinessSettings(
            @Valid @RequestBody BusinessSettingsRequest request) {

        BusinessSettingsResponse response =
                businessSettingsService.updateBusinessSettings(request);

        return ResponseEntity.ok(response);
    }

    // UPLOAD / REPLACE BUSINESS LOGO
    @PostMapping(
            value = "/logo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<BusinessSettingsResponse> uploadLogo(
            @RequestParam("image") MultipartFile image) {

        BusinessSettingsResponse response =
                businessSettingsService.uploadLogo(image);

        return ResponseEntity.ok(response);
    }

    // DELETE BUSINESS LOGO
    @DeleteMapping("/logo")
    public ResponseEntity<BusinessSettingsResponse> deleteLogo() {

        BusinessSettingsResponse response =
                businessSettingsService.deleteLogo();

        return ResponseEntity.ok(response);
    }
}
