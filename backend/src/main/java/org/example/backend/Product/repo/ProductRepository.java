
package org.example.backend.Product.repo;

import org.example.backend.Product.entity.Product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Check duplicate product name
    boolean existsByProductNameIgnoreCase(String productName);

    boolean existsByProductNameIgnoreCaseAndIdNot(
            String productName,
            Long id
    );

    // ADMIN: All products
    // Use inherited findAll(Pageable) from JpaRepository.

    // ADMIN: Products by category
    Page<Product> findByCategoryId(
            Long categoryId,
            Pageable pageable
    );

    // CUSTOMER: Active and available products
    Page<Product> findByActiveTrueAndAvailableTrue(
            Pageable pageable
    );

    // CUSTOMER: Active and available products by category
    Page<Product> findByCategoryIdAndActiveTrueAndAvailableTrue(
            Long categoryId,
            Pageable pageable
    );

    // ADMIN: Active products
    Page<Product> findByActiveTrue(Pageable pageable);

    // ADMIN: Products by active status
    Page<Product> findByActive(
            Boolean active,
            Pageable pageable
    );
}
