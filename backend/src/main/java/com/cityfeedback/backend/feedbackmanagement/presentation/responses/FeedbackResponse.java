package com.cityfeedback.backend.feedbackmanagement.presentation.responses;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;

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