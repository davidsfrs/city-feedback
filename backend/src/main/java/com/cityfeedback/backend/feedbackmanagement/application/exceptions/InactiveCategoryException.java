package com.cityfeedback.backend.feedbackmanagement.application.exceptions;

import java.util.UUID;

public class InactiveCategoryException extends RuntimeException {

    public InactiveCategoryException(UUID categoryId) {
        super("Category is inactive: " + categoryId);
    }
}