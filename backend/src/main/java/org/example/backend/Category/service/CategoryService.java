
package org.example.backend.Category.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import lombok.RequiredArgsConstructor;

import org.example.backend.Category.dto.CategoryRequest;
import org.example.backend.Category.dto.CategoryResponse;
import org.example.backend.Category.entity.Category;
import org.example.backend.Category.repo.CategoryRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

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
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final Cloudinary cloudinary;

    private static final int PAGE_SIZE = 5;

    // CREATE CATEGORY
    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {

        String categoryName = request.getCategoryName().trim();

        if (categoryRepository.existsByCategoryNameIgnoreCase(categoryName)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Category already exists"
            );
        }

        Category category = new Category();

        category.setCategoryName(categoryName);
        category.setDescription(request.getDescription());
        category.setAiDescription(request.getAiDescription());

        category.setDisplayOrder(
                request.getDisplayOrder() == null ? 0 : request.getDisplayOrder()
        );

        category.setActive(
                request.getActive() == null || request.getActive()
        );

        return mapToResponse(categoryRepository.save(category));
    }

    // GET ALL CATEGORIES - PAGINATION + SEARCH
    @Transactional(readOnly = true)
    public Page<CategoryResponse> getAllCategories(
            int page,
            String keyword
    ) {

        if (page < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page number cannot be negative"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                PAGE_SIZE,
                Sort.by(
                        Sort.Order.asc("displayOrder"),
                        Sort.Order.asc("id")
                )
        );

        Page<Category> categories;

        if (keyword != null && !keyword.isBlank()) {
            categories = categoryRepository
                    .findByCategoryNameContainingIgnoreCase(
                            keyword.trim(),
                            pageable
                    );
        } else {
            categories = categoryRepository.findAll(pageable);
        }

        return categories.map(this::mapToResponse);
    }

    // GET ACTIVE CATEGORIES - CUSTOMER
    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveCategories() {

        return categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET CATEGORY BY ID
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {

        return mapToResponse(getCategoryEntity(id));
    }

    // UPDATE CATEGORY
    @Transactional
    public CategoryResponse updateCategory(
            Long id,
            CategoryRequest request
    ) {

        Category category = getCategoryEntity(id);

        String categoryName = request.getCategoryName().trim();

        if (categoryRepository.existsByCategoryNameIgnoreCaseAndIdNot(
                categoryName, id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Category name already exists"
            );
        }

        category.setCategoryName(categoryName);
        category.setDescription(request.getDescription());
        category.setAiDescription(request.getAiDescription());

        if (request.getDisplayOrder() != null) {
            category.setDisplayOrder(request.getDisplayOrder());
        }

        if (request.getActive() != null) {
            category.setActive(request.getActive());
        }

        return mapToResponse(categoryRepository.save(category));
    }

    // UPLOAD / REPLACE CATEGORY IMAGE
    @Transactional
    public CategoryResponse uploadCategoryImage(
            Long id,
            MultipartFile image
    ) {

        validateImage(image);

        Category category = getCategoryEntity(id);
        String oldPublicId = category.getImagePublicId();

        try {

            Map uploadResult = cloudinary.uploader().upload(
                    image.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "tea-shop/categories",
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

            category.setImageUrl(imageUrl);
            category.setImagePublicId(publicId);

            Category savedCategory = categoryRepository.save(category);

            if (oldPublicId != null && !oldPublicId.isBlank()) {
                deleteCloudinaryImage(oldPublicId);
            }

            return mapToResponse(savedCategory);

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to upload category image",
                    e
            );
        }
    }

    // DELETE CATEGORY IMAGE
    @Transactional
    public CategoryResponse deleteCategoryImage(Long id) {

        Category category = getCategoryEntity(id);

        String publicId = category.getImagePublicId();

        if (publicId == null || publicId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Category image not found"
            );
        }

        category.setImageUrl(null);
        category.setImagePublicId(null);

        Category updatedCategory = categoryRepository.save(category);

        deleteCloudinaryImage(publicId);

        return mapToResponse(updatedCategory);
    }

    // ACTIVATE / DEACTIVATE CATEGORY
    @Transactional
    public CategoryResponse updateCategoryStatus(
            Long id,
            Boolean active
    ) {

        if (active == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category status is required"
            );
        }

        Category category = getCategoryEntity(id);

        category.setActive(active);

        return mapToResponse(categoryRepository.save(category));
    }

    // VALIDATE IMAGE
    private void validateImage(MultipartFile image) {

        if (image == null || image.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image"
            );
        }

        if (image.getContentType() == null ||
                !List.of("image/jpeg", "image/png", "image/webp")
                        .contains(image.getContentType())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPG, PNG and WEBP images are allowed"
            );
        }

        if (image.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image size cannot exceed 5 MB"
            );
        }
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
                        "Failed to delete image from Cloudinary"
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

    // GET CATEGORY ENTITY
    private Category getCategoryEntity(Long id) {

        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"
                ));
    }

    // ENTITY TO RESPONSE DTO
    private CategoryResponse mapToResponse(Category category) {

        return CategoryResponse.builder()
                .id(category.getId())
                .categoryName(category.getCategoryName())
                .description(category.getDescription())
                .aiDescription(category.getAiDescription())
                .imageUrl(category.getImageUrl())
                .imagePublicId(category.getImagePublicId())
                .displayOrder(category.getDisplayOrder())
                .active(category.getActive())
                .createdAt(category.getCreatedAt())
                .updatedAt(category.getUpdatedAt())
                .build();
    }
}
