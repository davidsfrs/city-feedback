package com.cityfeedback.backend.feedbackmanagement.application.commands;

import com.cityfeedback.backend.common.security.UserRole;

import java.util.UUID;

public record CreateCommentCommand(
        UUID feedbackId,
        UUID authorId,
        UUID authenticatedUserId,
        UserRole requestingUserRole,
        String content
) {
}
