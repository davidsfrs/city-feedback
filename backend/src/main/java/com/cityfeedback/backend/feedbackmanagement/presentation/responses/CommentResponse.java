package com.cityfeedback.backend.feedbackmanagement.presentation.responses;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;

import java.time.LocalDateTime;
import java.util.UUID;

public record CommentResponse(
        UUID id,
        UUID feedbackId,
        UUID authorId,
        String content,
        LocalDateTime createdAt
) {

    public static CommentResponse from(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getFeedbackId(),
                comment.getAuthorId(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }
}
