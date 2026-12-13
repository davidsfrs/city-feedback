package com.cityfeedback.backend.feedbackmanagement.application.services;

import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.DuplicateCategoryNameException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {

    private final FeedbackCategoryRepository categoryRepository;

    public CategoryService(FeedbackCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @PreAuthorize("hasRole('ADMIN')")
    public FeedbackCategory createCategory(
            String name,
            String description
    ) {
        FeedbackCategory category = new FeedbackCategory(
                name,
                description
        );

        categoryRepository.save(category);

        return category;
    }

    public FeedbackCategory getCategoryById(UUID categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new CategoryNotFoundException(categoryId)
                );
    }

    public List<FeedbackCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    public List<FeedbackCategory> getActiveCategories() {
        return categoryRepository.findAll()
                .stream()
                .filter(FeedbackCategory::isActive)
                .toList();
    }

    @PreAuthorize("hasRole('ADMIN')")
    public void deactivateCategory(UUID categoryId) {
        FeedbackCategory category = getCategoryById(categoryId);

        category.deactivate();

        categoryRepository.save(category);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public void activateCategory(UUID categoryId) {
        FeedbackCategory category = getCategoryById(categoryId);

        category.activate();

        categoryRepository.save(category);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public FeedbackCategory updateCategory(
            UUID categoryId,
            String name,
            String description,
            Boolean active
    ) {
        FeedbackCategory category = getCategoryById(categoryId);

        String updatedName = name != null ? name : category.getName();
        String updatedDescription = description != null
                ? description
                : category.getDescription();

        if (categoryRepository.existsByNameForAnotherCategory(
                updatedName, categoryId)) {
            throw new DuplicateCategoryNameException(updatedName);
        }

        category.updateDetails(updatedName, updatedDescription);

        if (active != null) {
            if (active) {
                category.activate();
            } else {
                category.deactivate();
            }
        }

        categoryRepository.save(category);
        return category;
    }
}