package com.cityfeedback.backend.feedbackmanagement.presentation.responses;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import com.cityfeedback.backend.usermanagement.domain.model.User;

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
        UUID categoryId,
        String citizenFirstName,
        String citizenLastName,
        String citizenEmail
) {

    public static FeedbackResponse from(Feedback feedback, User citizen) {
        return new FeedbackResponse(
                feedback.getId(),
                feedback.getTitle(),
                feedback.getDescription(),
                feedback.getCreatedAt(),
                feedback.getUpdatedAt(),
                feedback.getStatus(),
                feedback.getCitizenId(),
                feedback.getCategoryId(),
                citizen.getFirstName(),
                citizen.getLastName(),
                citizen.getEmail().value()
        );
    }
}
