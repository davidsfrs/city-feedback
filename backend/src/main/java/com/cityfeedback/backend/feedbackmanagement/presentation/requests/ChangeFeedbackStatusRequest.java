package com.cityfeedback.backend.feedbackmanagement.presentation.requests;

import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import jakarta.validation.constraints.NotNull;

public record ChangeFeedbackStatusRequest(
        @NotNull FeedbackStatus status
) {}
