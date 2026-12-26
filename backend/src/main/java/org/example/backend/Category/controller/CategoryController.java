
package org.example.backend.Category.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.backend.Category.dto.CategoryRequest;
import org.example.backend.Category.dto.CategoryResponse;
import org.example.backend.Category.service.CategoryService;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/tea-shop")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // CREATE CATEGORY
    @PostMapping("/admin/categories")
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CategoryRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(categoryService.createCategory(request));
    }

    // GET ALL CATEGORIES - PAGINATION + SEARCH
    @GetMapping("/admin/categories")
    public ResponseEntity<Page<CategoryResponse>> getAllCategories(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(required = false) String keyword) {

        return ResponseEntity.ok(
                categoryService.getAllCategories(page, keyword)
        );
    }

    // GET ACTIVE CATEGORIES - CUSTOMER
    @GetMapping("/public/categories")
    public ResponseEntity<List<CategoryResponse>> getActiveCategories() {

        return ResponseEntity.ok(
                categoryService.getActiveCategories()
        );
    }

    // GET CATEGORY BY ID
    @GetMapping("/admin/categories/{id}")
    public ResponseEntity<CategoryResponse> getCategoryById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                categoryService.getCategoryById(id)
        );
    }

    // UPDATE CATEGORY
    @PutMapping("/admin/categories/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {

        return ResponseEntity.ok(
                categoryService.updateCategory(id, request)
        );
    }

    // UPLOAD / REPLACE CATEGORY IMAGE
    @PostMapping(
            value = "/admin/categories/{id}/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<CategoryResponse> uploadCategoryImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        return ResponseEntity.ok(
                categoryService.uploadCategoryImage(id, image)
        );
    }

    // DELETE CATEGORY IMAGE
    @DeleteMapping("/admin/categories/{id}/image")
    public ResponseEntity<CategoryResponse> deleteCategoryImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                categoryService.deleteCategoryImage(id)
        );
    }

    // ACTIVATE / DEACTIVATE CATEGORY
    @PatchMapping("/admin/categories/{id}/status")
    public ResponseEntity<CategoryResponse> updateCategoryStatus(
            @PathVariable Long id,
            @RequestParam Boolean active) {

        return ResponseEntity.ok(
                categoryService.updateCategoryStatus(id, active)
        );
    }
}
