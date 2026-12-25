package org.example.backend.Product.repo;

import org.example.backend.Product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Check duplicate product name
    boolean existsByProductNameIgnoreCase(String productName);

    boolean existsByProductNameIgnoreCaseAndIdNot(
            String productName,
            Long id
    );

    // Admin: Get all products
    List<Product> findAllByOrderByDisplayOrderAsc();

    // Admin: Get products by category
    List<Product> findByCategoryIdOrderByDisplayOrderAsc(Long categoryId);

    // Customer: Get active and available products
    List<Product> findByActiveTrueAndAvailableTrueOrderByDisplayOrderAsc();

    // Customer: Get active and available products by category
    List<Product> findByCategoryIdAndActiveTrueAndAvailableTrueOrderByDisplayOrderAsc(
            Long categoryId
    );

    // Admin: Get active products
    List<Product> findByActiveTrueOrderByDisplayOrderAsc();

    // Admin: Get products by active status
    List<Product> findByActiveOrderByDisplayOrderAsc(Boolean active);
}