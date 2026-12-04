package com.cityfeedback.backend.feedbackmanagement.application.dto;

import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategory;

import java.util.UUID;

public record CategoryResponse(
        UUID categoryId,
        String name,
        String description,
        boolean active
) {
    public static CategoryResponse from(FeedbackCategory category) {
        return new CategoryResponse(
                category.getCategoryId(),
                category.getName(),
                category.getDescription(),
                category.isActive()
        );
    }
}