package com.cityfeedback.backend.feedbackmanagement.application.commands;

import java.util.UUID;

public record SubmitFeedbackCommand(
        String title,
        String description,
        UUID citizenId,
        UUID categoryId
) {
}