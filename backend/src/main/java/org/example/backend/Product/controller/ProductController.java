
package org.example.backend.Product.controller;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.example.backend.Product.dto.ProductRequest;
import org.example.backend.Product.dto.ProductResponse;
import org.example.backend.Product.dto.CustomerProductResponse;
import org.example.backend.Product.service.ProductService;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;


    // =========================================
    // ADMIN PRODUCT APIs
    // =========================================

    // CREATE PRODUCT

    @PostMapping("/admin/products")
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductRequest request) {

        return ResponseEntity.ok(
                productService.createProduct(request)
        );
    }


    // GET ALL PRODUCTS

    @GetMapping("/admin/products")
    public ResponseEntity<List<ProductResponse>> getAllProducts() {

        return ResponseEntity.ok(
                productService.getAllProducts()
        );
    }


    // GET PRODUCTS BY CATEGORY

    @GetMapping("/admin/products/category/{categoryId}")
    public ResponseEntity<List<ProductResponse>> getProductsByCategory(
            @PathVariable Long categoryId) {

        return ResponseEntity.ok(
                productService.getProductsByCategory(categoryId)
        );
    }


    // GET PRODUCT BY ID

    @GetMapping("/admin/products/{id}")
    public ResponseEntity<ProductResponse> getProductById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.getProductById(id)
        );
    }


    // UPDATE PRODUCT

    @PutMapping("/admin/products/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {

        return ResponseEntity.ok(
                productService.updateProduct(id, request)
        );
    }


    // =========================================
    // MAIN IMAGE APIs
    // =========================================

    // UPLOAD / REPLACE MAIN IMAGE

    @PostMapping(
            value = "/admin/products/{id}/main-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProductResponse> uploadMainImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        return ResponseEntity.ok(
                productService.uploadMainImage(id, image)
        );
    }


    // DELETE MAIN IMAGE

    @DeleteMapping("/admin/products/{id}/main-image")
    public ResponseEntity<ProductResponse> deleteMainImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.deleteMainImage(id)
        );
    }


    // =========================================
    // SECOND IMAGE APIs
    // =========================================

    // UPLOAD / REPLACE SECOND IMAGE

    @PostMapping(
            value = "/admin/products/{id}/second-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProductResponse> uploadSecondImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        return ResponseEntity.ok(
                productService.uploadSecondImage(id, image)
        );
    }


    // DELETE SECOND IMAGE

    @DeleteMapping("/admin/products/{id}/second-image")
    public ResponseEntity<ProductResponse> deleteSecondImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.deleteSecondImage(id)
        );
    }


    // =========================================
    // THIRD IMAGE APIs
    // =========================================

    // UPLOAD / REPLACE THIRD IMAGE

    @PostMapping(
            value = "/admin/products/{id}/third-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProductResponse> uploadThirdImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {

        return ResponseEntity.ok(
                productService.uploadThirdImage(id, image)
        );
    }


    // DELETE THIRD IMAGE

    @DeleteMapping("/admin/products/{id}/third-image")
    public ResponseEntity<ProductResponse> deleteThirdImage(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                productService.deleteThirdImage(id)
        );
    }


    // =========================================
    // CUSTOMER PUBLIC APIs
    // =========================================

    // GET ALL ACTIVE AND AVAILABLE PRODUCTS

    @GetMapping("/public/products")
    public ResponseEntity<List<CustomerProductResponse>> getCustomerProducts() {

        return ResponseEntity.ok(
                productService.getCustomerProducts()
        );
    }


    // GET ACTIVE AND AVAILABLE PRODUCTS BY CATEGORY

    @GetMapping("/public/products/category/{categoryId}")
    public ResponseEntity<List<CustomerProductResponse>>
    getCustomerProductsByCategory(
            @PathVariable Long categoryId) {

        return ResponseEntity.ok(
                productService.getCustomerProductsByCategory(categoryId)
        );
    }
}
