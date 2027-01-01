package com.cityfeedback.backend.feedbackmanagement.application.exceptions;

import java.util.UUID;

public class FeedbackNotFoundException extends RuntimeException {
    public FeedbackNotFoundException(UUID feedbackId) {
        super("Feedback not found: " + feedbackId);
    }
}
