package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.CategoryDto;
import com.example.MSK_Electric_Electronics.dto.CategoryRequest;
import com.example.MSK_Electric_Electronics.entity.Category;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.exception.ResourceNotFoundException;
import com.example.MSK_Electric_Electronics.mapper.CategoryMapper;
import com.example.MSK_Electric_Electronics.repository.CategoryRepository;
import com.example.MSK_Electric_Electronics.repository.ProductRepository;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.CategoryValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CategoryMapper categoryMapper;
    private final CategoryValidator categoryValidator;

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(c -> categoryMapper.toDto(c, productRepository.countByActiveTrueAndCategoryId(c.getId())))
                .toList();
    }

    @Transactional
    public CategoryDto createCategory(CategoryRequest request) {
        String name = categoryValidator.validateAndNormalizeName(request);
        categoryRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            throw new BadRequestException("Category already exists: " + name);
        });

        Category saved = categoryRepository.save(Category.builder()
                .name(name)
                .description(StringUtils.trimToNull(request.description()))
                .build());

        return categoryMapper.toDto(saved, 0);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryRequest request) {
        String name = categoryValidator.validateAndNormalizeName(request);
        Category category = findCategory(id);

        categoryRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException("Category already exists: " + name);
                });

        category.setName(name);
        category.setDescription(StringUtils.trimToNull(request.description()));
        Category saved = categoryRepository.save(category);
        long count = productRepository.countByActiveTrueAndCategoryId(saved.getId());
        return categoryMapper.toDto(saved, count);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = findCategory(id);
        long count = productRepository.countByActiveTrueAndCategoryId(category.getId());
        if (count > 0) {
            throw new BadRequestException(
                    "Cannot delete category '" + category.getName() + "' because " + count + " item(s) use it."
            );
        }
        categoryRepository.delete(category);
    }

    public Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
    }
}
