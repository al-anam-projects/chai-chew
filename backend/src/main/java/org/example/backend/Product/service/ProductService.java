
package org.example.backend.Product.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import org.example.backend.Category.entity.Category;
import org.example.backend.Category.repo.CategoryRepository;

import org.example.backend.Product.dto.ProductRequest;
import org.example.backend.Product.dto.ProductResponse;
import org.example.backend.Product.dto.CustomerProductResponse;
import org.example.backend.Product.entity.Product;
import org.example.backend.Product.repo.ProductRepository;

import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;

import java.time.LocalDateTime;

import java.util.Map;
import java.util.function.BiConsumer;
import java.util.function.Function;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final Cloudinary cloudinary;

    // CLOUDINARY FOLDERS

    private static final String MAIN_IMAGE_FOLDER =
            "tea-shop/products/main";

    private static final String SECOND_IMAGE_FOLDER =
            "tea-shop/products/second";

    private static final String THIRD_IMAGE_FOLDER =
            "tea-shop/products/third";

    private static final long MAX_IMAGE_SIZE = 5 * 1024 * 1024;


    // =========================================
    // PAGINATION
    // =========================================

    private Pageable createPageable(int page, int size) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        return PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.asc("displayOrder"),
                        Sort.Order.asc("id")
                )
        );
    }


    // CREATE PRODUCT

    public ProductResponse createProduct(ProductRequest request) {

        validateProductRequest(request);

        if (productRepository.existsByProductNameIgnoreCase(
                request.getProductName().trim())) {

            throw new IllegalArgumentException(
                    "Product name already exists"
            );
        }

        Category category = getValidCategory(request.getCategoryId());

        Product product = new Product();

        applyRequest(product, request, category);

        Product savedProduct = productRepository.save(product);

        return mapAdminResponse(savedProduct);
    }


    // =========================================
    // GET ALL PRODUCTS - ADMIN
    // =========================================

    public Page<ProductResponse> getAllProducts(int page, int size) {

        Page<Product> products = productRepository.findAll(
                createPageable(page, size)
        );

        return products.map(this::mapAdminResponse);
    }


    // =========================================
    // GET PRODUCTS BY CATEGORY - ADMIN
    // =========================================

    public Page<ProductResponse> getProductsByCategory(
            Long categoryId,
            int page,
            int size) {

        if (!categoryRepository.existsById(categoryId)) {
            throw new IllegalArgumentException("Category not found");
        }

        Page<Product> products = productRepository.findByCategoryId(
                categoryId,
                createPageable(page, size)
        );

        return products.map(this::mapAdminResponse);
    }


    // =========================================
    // GET ACTIVE PRODUCTS - ADMIN
    // =========================================

    public Page<ProductResponse> getActiveProducts(
            int page,
            int size) {

        Page<Product> products = productRepository.findByActiveTrue(
                createPageable(page, size)
        );

        return products.map(this::mapAdminResponse);
    }


    // =========================================
    // GET PRODUCTS BY STATUS - ADMIN
    // =========================================

    public Page<ProductResponse> getProductsByStatus(
            Boolean active,
            int page,
            int size) {

        Page<Product> products = productRepository.findByActive(
                active,
                createPageable(page, size)
        );

        return products.map(this::mapAdminResponse);
    }


    // GET PRODUCT BY ID - ADMIN

    public ProductResponse getProductById(Long id) {

        Product product = getProduct(id);

        return mapAdminResponse(product);
    }


    // =========================================
    // GET ACTIVE PRODUCTS - CUSTOMER
    // =========================================

    public Page<CustomerProductResponse> getCustomerProducts(
            int page,
            int size) {

        Page<Product> products =
                productRepository.findByActiveTrueAndAvailableTrue(
                        createPageable(page, size)
                );

        return products.map(this::mapCustomerResponse);
    }


    // =========================================
    // GET CUSTOMER PRODUCTS BY CATEGORY
    // =========================================

    public Page<CustomerProductResponse> getCustomerProductsByCategory(
            Long categoryId,
            int page,
            int size) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Category not found"));

        if (!Boolean.TRUE.equals(category.getActive())) {
            throw new IllegalArgumentException(
                    "Category is currently unavailable"
            );
        }

        Page<Product> products =
                productRepository
                        .findByCategoryIdAndActiveTrueAndAvailableTrue(
                                categoryId,
                                createPageable(page, size)
                        );

        return products.map(this::mapCustomerResponse);
    }


    // UPDATE PRODUCT

    public ProductResponse updateProduct(
            Long id,
            ProductRequest request) {

        Product product = getProduct(id);

        validateProductRequest(request);

        if (productRepository.existsByProductNameIgnoreCaseAndIdNot(
                request.getProductName().trim(), id)) {

            throw new IllegalArgumentException(
                    "Product name already exists"
            );
        }

        Category category = getValidCategory(request.getCategoryId());

        applyRequest(product, request, category);

        Product updatedProduct = productRepository.save(product);

        return mapAdminResponse(updatedProduct);
    }


    // =========================================
    // MAIN IMAGE
    // =========================================

    public ProductResponse uploadMainImage(
            Long productId,
            MultipartFile image) {

        return uploadProductImage(
                productId,
                image,
                MAIN_IMAGE_FOLDER,
                Product::getMainImagePublicId,
                Product::setMainImageUrl,
                Product::setMainImagePublicId
        );
    }


    public ProductResponse deleteMainImage(Long productId) {

        return deleteProductImage(
                productId,
                Product::getMainImagePublicId,
                Product::setMainImageUrl,
                Product::setMainImagePublicId
        );
    }


    // =========================================
    // SECOND IMAGE
    // =========================================

    public ProductResponse uploadSecondImage(
            Long productId,
            MultipartFile image) {

        return uploadProductImage(
                productId,
                image,
                SECOND_IMAGE_FOLDER,
                Product::getSecondImagePublicId,
                Product::setSecondImageUrl,
                Product::setSecondImagePublicId
        );
    }


    public ProductResponse deleteSecondImage(Long productId) {

        return deleteProductImage(
                productId,
                Product::getSecondImagePublicId,
                Product::setSecondImageUrl,
                Product::setSecondImagePublicId
        );
    }


    // =========================================
    // THIRD IMAGE
    // =========================================

    public ProductResponse uploadThirdImage(
            Long productId,
            MultipartFile image) {

        return uploadProductImage(
                productId,
                image,
                THIRD_IMAGE_FOLDER,
                Product::getThirdImagePublicId,
                Product::setThirdImageUrl,
                Product::setThirdImagePublicId
        );
    }


    public ProductResponse deleteThirdImage(Long productId) {

        return deleteProductImage(
                productId,
                Product::getThirdImagePublicId,
                Product::setThirdImageUrl,
                Product::setThirdImagePublicId
        );
    }


    // =========================================
    // COMMON IMAGE UPLOAD METHOD
    // =========================================

    private ProductResponse uploadProductImage(
            Long productId,
            MultipartFile image,
            String folder,
            Function<Product, String> publicIdGetter,
            BiConsumer<Product, String> urlSetter,
            BiConsumer<Product, String> publicIdSetter) {

        Product product = getProduct(productId);

        validateImage(image);

        try {

            Map<?, ?> uploadResult = cloudinary.uploader().upload(
                    image.getBytes(),
                    ObjectUtils.asMap(
                            "folder", folder,
                            "resource_type", "image"
                    )
            );

            String newImageUrl =
                    uploadResult.get("secure_url").toString();

            String newPublicId =
                    uploadResult.get("public_id").toString();

            String oldPublicId = publicIdGetter.apply(product);

            urlSetter.accept(product, newImageUrl);

            publicIdSetter.accept(product, newPublicId);

            Product savedProduct = productRepository.save(product);

            // Delete old image after successful database save

            if (oldPublicId != null && !oldPublicId.isBlank()) {
                deleteCloudinaryImage(oldPublicId);
            }

            return mapAdminResponse(savedProduct);

        } catch (IOException e) {

            throw new RuntimeException(
                    "Failed to upload product image",
                    e
            );
        }
    }


    // =========================================
    // COMMON IMAGE DELETE METHOD
    // =========================================

    private ProductResponse deleteProductImage(
            Long productId,
            Function<Product, String> publicIdGetter,
            BiConsumer<Product, String> urlSetter,
            BiConsumer<Product, String> publicIdSetter) {

        Product product = getProduct(productId);

        String publicId = publicIdGetter.apply(product);

        urlSetter.accept(product, null);

        publicIdSetter.accept(product, null);

        Product savedProduct = productRepository.save(product);

        if (publicId != null && !publicId.isBlank()) {
            deleteCloudinaryImage(publicId);
        }

        return mapAdminResponse(savedProduct);
    }


    // =========================================
    // VALIDATE PRODUCT REQUEST
    // =========================================

    private void validateProductRequest(ProductRequest request) {

        if (request.getPreparingCost() == null ||
                request.getSellingCost() == null) {

            throw new IllegalArgumentException(
                    "Preparing cost and selling cost are required"
            );
        }

        if (request.getPreparingCost().compareTo(BigDecimal.ZERO) < 0 ||
                request.getSellingCost().compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Product prices cannot be negative"
            );
        }

        if (request.getPreparationTimeMinutes() != null &&
                request.getPreparationTimeMinutes() < 0) {

            throw new IllegalArgumentException(
                    "Preparation time cannot be negative"
            );
        }

        validateDiscount(request);
    }


    // VALIDATE DISCOUNT

    private void validateDiscount(ProductRequest request) {

        boolean hasDiscount =
                request.getDiscountType() != null ||
                        request.getDiscountValue() != null ||
                        request.getDiscountStartDate() != null ||
                        request.getDiscountEndDate() != null;

        if (!hasDiscount) {
            return;
        }

        if (request.getDiscountType() == null ||
                request.getDiscountValue() == null ||
                request.getDiscountStartDate() == null ||
                request.getDiscountEndDate() == null) {

            throw new IllegalArgumentException(
                    "All discount fields are required when setting a discount"
            );
        }

        if (request.getDiscountValue().compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "Discount value must be greater than zero"
            );
        }

        if (request.getDiscountStartDate()
                .isAfter(request.getDiscountEndDate())) {

            throw new IllegalArgumentException(
                    "Discount start date must be before end date"
            );
        }

        if (request.getDiscountType() == Product.DiscountType.PERCENTAGE &&
                request.getDiscountValue()
                        .compareTo(new BigDecimal("100")) > 0) {

            throw new IllegalArgumentException(
                    "Percentage discount cannot exceed 100"
            );
        }

        if (request.getDiscountType() == Product.DiscountType.FIXED &&
                request.getDiscountValue()
                        .compareTo(request.getSellingCost()) > 0) {

            throw new IllegalArgumentException(
                    "Fixed discount cannot exceed selling price"
            );
        }
    }


    // =========================================
    // APPLY REQUEST TO ENTITY
    // =========================================

    private void applyRequest(
            Product product,
            ProductRequest request,
            Category category) {

        product.setProductName(request.getProductName().trim());

        product.setCategory(category);

        product.setDescription(request.getDescription());

        product.setAiDescription(request.getAiDescription());

        product.setPreparingCost(request.getPreparingCost());

        product.setSellingCost(request.getSellingCost());

        product.setDiscountType(request.getDiscountType());

        product.setDiscountValue(request.getDiscountValue());

        product.setDiscountStartDate(request.getDiscountStartDate());

        product.setDiscountEndDate(request.getDiscountEndDate());

        product.setIngredients(request.getIngredients());

        product.setTasteProfile(request.getTasteProfile());

        product.setServingSize(request.getServingSize());

        product.setPreparationTimeMinutes(
                request.getPreparationTimeMinutes()
        );

        product.setDietaryInformation(request.getDietaryInformation());

        if (request.getActive() != null) {
            product.setActive(request.getActive());
        }

        if (request.getAvailable() != null) {
            product.setAvailable(request.getAvailable());
        }

        if (request.getDisplayOrder() != null) {
            product.setDisplayOrder(request.getDisplayOrder());
        }
    }


    // =========================================
    // GET VALID CATEGORY
    // =========================================

    private Category getValidCategory(Long categoryId) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Category not found"));

        if (!Boolean.TRUE.equals(category.getActive())) {
            throw new IllegalArgumentException(
                    "Cannot assign product to an inactive category"
            );
        }

        return category;
    }


    // GET PRODUCT

    private Product getProduct(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found"));
    }


    // =========================================
    // CHECK DISCOUNT STATUS
    // =========================================

    private boolean isDiscountActive(Product product) {

        if (product.getDiscountType() == null ||
                product.getDiscountValue() == null ||
                product.getDiscountStartDate() == null ||
                product.getDiscountEndDate() == null) {

            return false;
        }

        LocalDateTime now = LocalDateTime.now();

        return !now.isBefore(product.getDiscountStartDate()) &&
                now.isBefore(product.getDiscountEndDate());
    }


    // =========================================
    // CALCULATE FINAL PRICE
    // =========================================

    private BigDecimal calculateFinalPrice(Product product) {

        BigDecimal sellingPrice = product.getSellingCost();

        if (!isDiscountActive(product)) {
            return sellingPrice;
        }

        BigDecimal discount;

        if (product.getDiscountType() ==
                Product.DiscountType.PERCENTAGE) {

            discount = sellingPrice
                    .multiply(product.getDiscountValue())
                    .divide(
                            new BigDecimal("100"),
                            2,
                            RoundingMode.HALF_UP
                    );

        } else {

            discount = product.getDiscountValue();
        }

        if (discount.compareTo(sellingPrice) > 0) {
            discount = sellingPrice;
        }

        return sellingPrice.subtract(discount)
                .setScale(2, RoundingMode.HALF_UP);
    }


    // =========================================
    // ADMIN RESPONSE MAPPING
    // =========================================

    private ProductResponse mapAdminResponse(Product product) {

        return ProductResponse.builder()

                .id(product.getId())

                .productName(product.getProductName())

                .categoryId(product.getCategory().getId())

                .categoryName(product.getCategory().getCategoryName())

                .description(product.getDescription())

                .aiDescription(product.getAiDescription())

                .preparingCost(product.getPreparingCost())

                .sellingCost(product.getSellingCost())

                .discountType(product.getDiscountType())

                .discountValue(product.getDiscountValue())

                .discountStartDate(product.getDiscountStartDate())

                .discountEndDate(product.getDiscountEndDate())

                .finalPrice(calculateFinalPrice(product))

                .discountActive(isDiscountActive(product))

                .mainImageUrl(product.getMainImageUrl())

                .mainImagePublicId(product.getMainImagePublicId())

                .secondImageUrl(product.getSecondImageUrl())

                .secondImagePublicId(product.getSecondImagePublicId())

                .thirdImageUrl(product.getThirdImageUrl())

                .thirdImagePublicId(product.getThirdImagePublicId())

                .ingredients(product.getIngredients())

                .tasteProfile(product.getTasteProfile())

                .servingSize(product.getServingSize())

                .preparationTimeMinutes(
                        product.getPreparationTimeMinutes()
                )

                .dietaryInformation(product.getDietaryInformation())

                .active(product.getActive())

                .available(product.getAvailable())

                .displayOrder(product.getDisplayOrder())

                .createdAt(product.getCreatedAt())

                .updatedAt(product.getUpdatedAt())

                .build();
    }


    // =========================================
    // CUSTOMER RESPONSE MAPPING
    // =========================================

    private CustomerProductResponse mapCustomerResponse(Product product) {

        boolean discountActive = isDiscountActive(product);

        return CustomerProductResponse.builder()

                .id(product.getId())

                .productName(product.getProductName())

                .categoryId(product.getCategory().getId())

                .categoryName(product.getCategory().getCategoryName())

                .description(product.getDescription())

                .sellingCost(product.getSellingCost())

                .finalPrice(calculateFinalPrice(product))

                .discountActive(discountActive)

                .discountType(
                        discountActive ? product.getDiscountType() : null
                )

                .discountValue(
                        discountActive ? product.getDiscountValue() : null
                )

                .mainImageUrl(product.getMainImageUrl())

                .secondImageUrl(product.getSecondImageUrl())

                .thirdImageUrl(product.getThirdImageUrl())

                .ingredients(product.getIngredients())

                .tasteProfile(product.getTasteProfile())

                .servingSize(product.getServingSize())

                .preparationTimeMinutes(
                        product.getPreparationTimeMinutes()
                )

                .dietaryInformation(product.getDietaryInformation())

                .build();
    }


    // =========================================
    // VALIDATE IMAGE
    // =========================================

    private void validateImage(MultipartFile image) {

        if (image == null || image.isEmpty()) {
            throw new IllegalArgumentException("Please select an image");
        }

        if (image.getSize() > MAX_IMAGE_SIZE) {
            throw new IllegalArgumentException(
                    "Image size cannot exceed 5 MB"
            );
        }

        String contentType = image.getContentType();

        if (contentType == null ||
                !(contentType.equals("image/jpeg") ||
                        contentType.equals("image/png") ||
                        contentType.equals("image/webp"))) {

            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed"
            );
        }
    }


    // =========================================
    // DELETE CLOUDINARY IMAGE
    // =========================================

    private void deleteCloudinaryImage(String publicId) {

        try {

            cloudinary.uploader().destroy(
                    publicId,
                    ObjectUtils.emptyMap()
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to delete image from Cloudinary",
                    e
            );
        }
    }
}
