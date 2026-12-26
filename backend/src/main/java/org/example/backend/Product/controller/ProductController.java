
package org.example.backend.Product.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.backend.Product.dto.ProductRequest;
import org.example.backend.Product.dto.ProductResponse;
import org.example.backend.Product.dto.CustomerProductResponse;
import org.example.backend.Product.service.ProductService;

import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/tea-shop")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // =========================================
    // ADMIN PRODUCT APIs
    // =========================================

    @PostMapping("/admin/products")
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductRequest request) {

        return ResponseEntity.status(201)
                .body(productService.createProduct(request));
    }

    @GetMapping("/admin/products")
    public ResponseEntity<Page<ProductResponse>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                productService.getAllProducts(page, size));
    }

    @GetMapping("/admin/products/category/{categoryId}")
    public ResponseEntity<Page<ProductResponse>> getProductsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                productService.getProductsByCategory(categoryId, page, size));
    }

    @GetMapping("/admin/products/active")
    public ResponseEntity<Page<ProductResponse>> getActiveProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                productService.getActiveProducts(page, size));
    }

    @GetMapping("/admin/products/status")
    public ResponseEntity<Page<ProductResponse>> getProductsByStatus(
            @RequestParam Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                productService.getProductsByStatus(active, page, size));
    }

    @GetMapping("/admin/products/{id}")
    public ResponseEntity<ProductResponse> getProductById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.getProductById(id));
    }

    @PutMapping("/admin/products/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {

        return ResponseEntity.ok(
                productService.updateProduct(id, request));
    }

    // =========================================
    // MAIN IMAGE
    // =========================================

    @PostMapping(
            value = "/admin/products/{id}/main-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponse> uploadMainImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        return ResponseEntity.ok(
                productService.uploadMainImage(id, image));
    }

    @DeleteMapping("/admin/products/{id}/main-image")
    public ResponseEntity<ProductResponse> deleteMainImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.deleteMainImage(id));
    }

    // =========================================
    // SECOND IMAGE
    // =========================================

    @PostMapping(
            value = "/admin/products/{id}/second-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponse> uploadSecondImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        return ResponseEntity.ok(
                productService.uploadSecondImage(id, image));
    }

    @DeleteMapping("/admin/products/{id}/second-image")
    public ResponseEntity<ProductResponse> deleteSecondImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.deleteSecondImage(id));
    }

    // =========================================
    // THIRD IMAGE
    // =========================================

    @PostMapping(
            value = "/admin/products/{id}/third-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponse> uploadThirdImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        return ResponseEntity.ok(
                productService.uploadThirdImage(id, image));
    }

    @DeleteMapping("/admin/products/{id}/third-image")
    public ResponseEntity<ProductResponse> deleteThirdImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.deleteThirdImage(id));
    }

    // =========================================
    // CUSTOMER PUBLIC APIs
    // =========================================

    @GetMapping("/public/products")
    public ResponseEntity<Page<CustomerProductResponse>> getCustomerProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                productService.getCustomerProducts(page, size));
    }

    @GetMapping("/public/products/category/{categoryId}")
    public ResponseEntity<Page<CustomerProductResponse>>
    getCustomerProductsByCategory(
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return ResponseEntity.ok(
                productService.getCustomerProductsByCategory(
                        categoryId, page, size));
    }
}
