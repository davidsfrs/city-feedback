package com.cityfeedback.backend.feedbackmanagement.domain.exceptions;

import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;

public class InvalidFeedbackStatusTransitionException extends RuntimeException {

    public InvalidFeedbackStatusTransitionException(
            FeedbackStatus currentStatus,
            FeedbackStatus newStatus
    ) {
        super("Invalid status transition from " + currentStatus + " to " + newStatus);
    }
}
