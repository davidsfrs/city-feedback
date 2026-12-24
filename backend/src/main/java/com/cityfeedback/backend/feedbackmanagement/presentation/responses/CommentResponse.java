package com.cityfeedback.backend.feedbackmanagement.presentation.responses;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.usermanagement.domain.model.User;

import java.time.LocalDateTime;
import java.util.UUID;

public record CommentResponse(
        UUID id,
        UUID feedbackId,
        UUID authorId,
        String authorFirstName,
        String authorLastName,
        String authorRole,
        String content,
        LocalDateTime createdAt
) {

    public static CommentResponse from(Comment comment, User author) {
        return new CommentResponse(
                comment.getId(),
                comment.getFeedbackId(),
                comment.getAuthorId(),
                author.getFirstName(),
                author.getLastName(),
                author.getRole().name(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }
}

