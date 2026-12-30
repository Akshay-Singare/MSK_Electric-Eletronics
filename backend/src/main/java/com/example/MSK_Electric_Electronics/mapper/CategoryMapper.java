package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.CategoryDto;
import com.example.MSK_Electric_Electronics.entity.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public CategoryDto toDto(Category category, long productCount) {
        return new CategoryDto(
                category.getId(),
                category.getName(),
                category.getDescription(),
                productCount,
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}
