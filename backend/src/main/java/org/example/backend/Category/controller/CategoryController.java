
package org.example.backend.Category.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.backend.Category.dto.CategoryRequest;
import org.example.backend.Category.dto.CategoryResponse;
import org.example.backend.Category.service.CategoryService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // CREATE CATEGORY - ADMIN
    @PostMapping("/admin/categories")
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CategoryRequest request) {

        CategoryResponse response =
                categoryService.createCategory(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET ALL CATEGORIES - ADMIN
    @GetMapping("/admin/categories")
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {

        return ResponseEntity.ok(
                categoryService.getAllCategories()
        );
    }

    // GET ACTIVE CATEGORIES - CUSTOMER
    @GetMapping("/public/categories")
    public ResponseEntity<List<CategoryResponse>> getActiveCategories() {

        return ResponseEntity.ok(
                categoryService.getActiveCategories()
        );
    }

    // GET CATEGORY BY ID - ADMIN
    @GetMapping("/admin/categories/{id}")
    public ResponseEntity<CategoryResponse> getCategoryById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                categoryService.getCategoryById(id)
        );
    }

    // UPDATE CATEGORY - ADMIN
    @PutMapping("/admin/categories/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {

        return ResponseEntity.ok(
                categoryService.updateCategory(id, request)
        );
    }

    // UPLOAD / REPLACE CATEGORY IMAGE - ADMIN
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

    // DELETE CATEGORY IMAGE - ADMIN
    @DeleteMapping("/admin/categories/{id}/image")
    public ResponseEntity<CategoryResponse> deleteCategoryImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                categoryService.deleteCategoryImage(id)
        );
    }

    // ACTIVATE / DEACTIVATE CATEGORY - ADMIN
    @PatchMapping("/admin/categories/{id}/status")
    public ResponseEntity<CategoryResponse> updateCategoryStatus(
            @PathVariable Long id,
            @RequestParam Boolean active) {

        return ResponseEntity.ok(
                categoryService.updateCategoryStatus(id, active)
        );
    }
}
