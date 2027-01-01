package com.cityfeedback.backend.feedbackmanagement.application.services;

import com.cityfeedback.backend.feedbackmanagement.application.commands.ActivateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.CreateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.DeactivateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.UpdateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.DuplicateCategoryNameException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

@Service
public class CategoryService {

    private final FeedbackCategoryRepository categoryRepository;

    public CategoryService(FeedbackCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @PreAuthorize("hasRole('ADMIN')")
    public FeedbackCategory createCategory(CreateCategoryCommand command) {
        FeedbackCategory category = new FeedbackCategory(command.name(), command.description());

        categoryRepository.save(category);

        return category;
    }

    public FeedbackCategory getCategoryById(UUID categoryId) {
        return categoryRepository.findById(categoryId).orElseThrow(() -> new CategoryNotFoundException(categoryId));
    }

    public List<FeedbackCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    public List<FeedbackCategory> getActiveCategories() {
        return categoryRepository.findAll().stream()
                .filter(FeedbackCategory::isActive)
                .toList();
    }

    @PreAuthorize("hasRole('ADMIN')")
    public void deactivateCategory(DeactivateCategoryCommand command) {
        FeedbackCategory category = getCategoryById(command.categoryId());

        category.deactivate();

        categoryRepository.save(category);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public void activateCategory(ActivateCategoryCommand command) {
        FeedbackCategory category = getCategoryById(command.categoryId());

        category.activate();

        categoryRepository.save(category);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public FeedbackCategory updateCategory(UpdateCategoryCommand command) {
        UUID categoryId = command.categoryId();
        FeedbackCategory category = getCategoryById(categoryId);

        String updatedName = command.name() != null ? command.name().trim() : category.getName();

        if (categoryRepository.existsByNameForAnotherCategory(updatedName, categoryId)) {
            throw new DuplicateCategoryNameException(updatedName);
        }

        FeedbackCategory updatedCategory =
                category.withUpdatedDetails(command.name(), command.description(), command.active());

        categoryRepository.save(updatedCategory);

        return updatedCategory;
    }
}
