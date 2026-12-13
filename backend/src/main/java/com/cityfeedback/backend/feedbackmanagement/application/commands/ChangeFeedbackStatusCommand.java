package com.cityfeedback.backend.feedbackmanagement.application.commands;

import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;

import java.util.UUID;

public record ChangeFeedbackStatusCommand(
        UUID feedbackId,
        FeedbackStatus newStatus
) {
}
