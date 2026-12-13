package com.cityfeedback.backend.feedbackmanagement.application.exceptions;

import java.util.UUID;

public class CommentNotFoundException extends RuntimeException {

    public CommentNotFoundException(UUID commentId) {
        super("Comment not found: " + commentId);
    }
}
