package com.cityfeedback.backend.feedbackmanagement.application.dto;

import com.cityfeedback.backend.feedbackmanagement.domain.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record FeedbackResponse(
        UUID id,
        String title,
        String description,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        FeedbackStatus status,
        UUID citizenId,
        UUID categoryId
) {
    public static FeedbackResponse from(Feedback feedback) {
        return new FeedbackResponse(
                feedback.getId(),
                feedback.getTitle(),
                feedback.getDescription(),
                feedback.getCreatedAt(),
                feedback.getUpdatedAt(),
                feedback.getStatus(),
                feedback.getCitizenId(),
                feedback.getCategoryId()
        );
    }
}