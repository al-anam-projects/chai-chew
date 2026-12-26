
package org.example.backend.Category.repo;

import org.example.backend.Category.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsByCategoryNameIgnoreCase(String categoryName);

    boolean existsByCategoryNameIgnoreCaseAndIdNot(
            String categoryName,
            Long id
    );

    Page<Category> findByCategoryNameContainingIgnoreCase(
            String categoryName,
            Pageable pageable
    );

    List<Category> findAllByOrderByDisplayOrderAsc();

    List<Category> findByActiveTrueOrderByDisplayOrderAsc();
}
