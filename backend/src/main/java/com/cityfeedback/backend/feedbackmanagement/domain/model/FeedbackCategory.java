package com.cityfeedback.backend.feedbackmanagement.domain.model;

import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InactiveCategoryException;
import lombok.Getter;

import java.util.UUID;

@Getter
public class FeedbackCategory {

    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_DESCRIPTION_LENGTH = 500;

    private final UUID categoryId;
    private String name;
    private String description;
    private boolean active;

    public FeedbackCategory(String name, String description) {
        validateDetails(name, description);

        this.categoryId = UUID.randomUUID();
        this.name = name.trim();
        this.description = description.trim();
        this.active = true;
    }

    private void validateDetails(String name, String description) {
        if (name == null || description == null) {
            throw new IllegalArgumentException(
                    "Category name and description must not be null"
            );
        }

        String normalizedName = name.trim();
        String normalizedDescription = description.trim();

        if (normalizedName.isBlank()) {
            throw new IllegalArgumentException("Category name must not be blank");
        }

        if (normalizedDescription.isBlank()) {
            throw new IllegalArgumentException("Category description must not be blank");
        }

        if (normalizedName.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException(
                    "Category name must not exceed " + MAX_NAME_LENGTH + " characters."
            );
        }

        if (normalizedDescription.length() > MAX_DESCRIPTION_LENGTH) {
            throw new IllegalArgumentException(
                    "Category description must not exceed " + MAX_DESCRIPTION_LENGTH + " characters."
            );
        }
    }

    public void deactivate() {
        this.active = false;
    }

    public void activate() {
        this.active = true;
    }

    public void validateUsableForNewFeedback() {
        if (!active) {
            throw new InactiveCategoryException(categoryId);
        }
    }

    public void updateDetails(String name, String description) {
        validateDetails(name, description);

        this.name = name.trim();
        this.description = description.trim();
    }
}
