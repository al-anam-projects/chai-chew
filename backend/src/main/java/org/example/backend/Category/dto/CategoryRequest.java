
package org.example.backend.Category.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 100, message = "Category name cannot exceed 100 characters")
    private String categoryName;

    private String description;

    private String aiDescription;

    @Size(max = 500)
    private String imageUrl;

    @Size(max = 255)
    private String imagePublicId;

    private Integer displayOrder;

    private Boolean active;
}
