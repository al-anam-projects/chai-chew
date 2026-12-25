
package org.example.backend.BusinessSettings.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import lombok.RequiredArgsConstructor;

import org.example.backend.BusinessSettings.dto.BusinessSettingsRequest;
import org.example.backend.BusinessSettings.dto.BusinessSettingsResponse;
import org.example.backend.BusinessSettings.entity.BusinessSettings;
import org.example.backend.BusinessSettings.repo.BusinessSettingsRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BusinessSettingsService {

    private final BusinessSettingsRepository businessSettingsRepository;

    private final Cloudinary cloudinary;

    // CREATE BUSINESS SETTINGS
    @Transactional
    public BusinessSettingsResponse createBusinessSettings(
            BusinessSettingsRequest request) {

        if (businessSettingsRepository.count() > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Business settings already exist"
            );
        }

        BusinessSettings settings = new BusinessSettings();

        mapRequestToEntity(request, settings);

        BusinessSettings savedSettings =
                businessSettingsRepository.save(settings);

        return mapToResponse(savedSettings);
    }

    // GET BUSINESS SETTINGS
    @Transactional(readOnly = true)
    public BusinessSettingsResponse getBusinessSettings() {

        BusinessSettings settings = getSettingsEntity();

        return mapToResponse(settings);
    }

    // UPDATE BUSINESS SETTINGS
    @Transactional
    public BusinessSettingsResponse updateBusinessSettings(
            BusinessSettingsRequest request) {

        BusinessSettings settings = getSettingsEntity();

        mapRequestToEntity(request, settings);

        BusinessSettings updatedSettings =
                businessSettingsRepository.save(settings);

        return mapToResponse(updatedSettings);
    }

    // UPLOAD / REPLACE BUSINESS LOGO
    @Transactional
    public BusinessSettingsResponse uploadLogo(MultipartFile image) {

        if (image == null || image.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image"
            );
        }

        if (image.getContentType() == null ||
                !image.getContentType().startsWith("image/")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only image files are allowed"
            );
        }

        if (image.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image size cannot exceed 5 MB"
            );
        }

        BusinessSettings settings = getSettingsEntity();

        String oldPublicId = settings.getLogoPublicId();

        try {

            Map uploadResult = cloudinary.uploader().upload(
                    image.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "chai-chew/tea-shop/business/logo",
                            "resource_type", "image"
                    )
            );

            String imageUrl = (String) uploadResult.get("secure_url");

            String publicId = (String) uploadResult.get("public_id");

            if (imageUrl == null || publicId == null) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Cloudinary did not return image details"
                );
            }

            settings.setLogoUrl(imageUrl);
            settings.setLogoPublicId(publicId);

            BusinessSettings savedSettings =
                    businessSettingsRepository.save(settings);

            // Delete previous image after saving the new image details
            if (oldPublicId != null && !oldPublicId.isBlank()) {
                deleteCloudinaryImage(oldPublicId);
            }

            return mapToResponse(savedSettings);

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to upload business logo",
                    e
            );
        }
    }

    // DELETE BUSINESS LOGO
    @Transactional
    public BusinessSettingsResponse deleteLogo() {

        BusinessSettings settings = getSettingsEntity();

        String publicId = settings.getLogoPublicId();

        if (publicId == null || publicId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Business logo not found"
            );
        }

        // Remove logo details from database
        settings.setLogoUrl(null);
        settings.setLogoPublicId(null);

        BusinessSettings updatedSettings =
                businessSettingsRepository.save(settings);

        // Remove image from Cloudinary
        deleteCloudinaryImage(publicId);

        return mapToResponse(updatedSettings);
    }

    // DELETE IMAGE FROM CLOUDINARY
    private void deleteCloudinaryImage(String publicId) {

        try {

            Map result = cloudinary.uploader().destroy(
                    publicId,
                    ObjectUtils.emptyMap()
            );

            String status = (String) result.get("result");

            if (!"ok".equals(status) && !"not found".equals(status)) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Failed to delete previous image from Cloudinary"
                );
            }

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Cloudinary image deletion failed",
                    e
            );
        }
    }

    // GET BUSINESS SETTINGS ENTITY
    private BusinessSettings getSettingsEntity() {

        List<BusinessSettings> settingsList =
                businessSettingsRepository.findAll();

        if (settingsList.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Business settings not found"
            );
        }

        return settingsList.get(0);
    }

    // REQUEST DTO TO ENTITY
    private void mapRequestToEntity(
            BusinessSettingsRequest request,
            BusinessSettings settings) {

        settings.setBusinessName(request.getBusinessName());

        settings.setOwnerName(request.getOwnerName());

        settings.setPhone(request.getPhone());

        settings.setAlternatePhone(request.getAlternatePhone());

        settings.setEmail(request.getEmail());

        settings.setAddress(request.getAddress());

        settings.setCity(request.getCity());

        settings.setState(request.getState());

        settings.setPincode(request.getPincode());

        settings.setGstNumber(request.getGstNumber());

        settings.setCurrency(
                request.getCurrency() == null ||
                        request.getCurrency().isBlank()
                        ? "INR"
                        : request.getCurrency().trim()
        );

        settings.setInvoicePrefix(request.getInvoicePrefix());

        settings.setBillFooter(request.getBillFooter());
    }

    // ENTITY TO RESPONSE DTO
    private BusinessSettingsResponse mapToResponse(
            BusinessSettings settings) {

        return BusinessSettingsResponse.builder()
                .id(settings.getId())
                .businessName(settings.getBusinessName())
                .logoUrl(settings.getLogoUrl())
                .logoPublicId(settings.getLogoPublicId())
                .ownerName(settings.getOwnerName())
                .phone(settings.getPhone())
                .alternatePhone(settings.getAlternatePhone())
                .email(settings.getEmail())
                .address(settings.getAddress())
                .city(settings.getCity())
                .state(settings.getState())
                .pincode(settings.getPincode())
                .gstNumber(settings.getGstNumber())
                .currency(settings.getCurrency())
                .invoicePrefix(settings.getInvoicePrefix())
                .billFooter(settings.getBillFooter())
                .createdAt(settings.getCreatedAt())
                .updatedAt(settings.getUpdatedAt())
                .build();
    }
}
