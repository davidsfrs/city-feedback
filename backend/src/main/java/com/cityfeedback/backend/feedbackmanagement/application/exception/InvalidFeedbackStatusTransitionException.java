package com.cityfeedback.backend.feedbackmanagement.application.exception;

import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackStatus;

public class InvalidFeedbackStatusTransitionException extends RuntimeException {

    public InvalidFeedbackStatusTransitionException(
            FeedbackStatus currentStatus,
            FeedbackStatus newStatus
    ) {
        super("Invalid status transition from " + currentStatus + " to " + newStatus);
    }
}
