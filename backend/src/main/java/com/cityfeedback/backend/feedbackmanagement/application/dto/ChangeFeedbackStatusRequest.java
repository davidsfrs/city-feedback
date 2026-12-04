package com.cityfeedback.backend.feedbackmanagement.application.dto;

import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackStatus;
import jakarta.validation.constraints.NotNull;

public record ChangeFeedbackStatusRequest(
        @NotNull FeedbackStatus status
) {}
