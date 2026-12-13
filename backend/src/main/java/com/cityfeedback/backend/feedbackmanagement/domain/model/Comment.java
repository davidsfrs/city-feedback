package com.cityfeedback.backend.feedbackmanagement.domain.model;

import lombok.Getter;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;

@Getter
public class Comment {

    public static final int MAX_CONTENT_LENGTH = 1000;

    private final UUID id;
    private final UUID feedbackId;
    private final UUID authorId;
    private final String content;
    private final LocalDateTime createdAt;

    public Comment(UUID feedbackId, UUID authorId, String content) {
        this(UUID.randomUUID(), feedbackId, authorId, content, LocalDateTime.now());
    }

    public Comment(UUID id, UUID feedbackId, UUID authorId, String content, LocalDateTime createdAt) {
        if (id == null) {
            throw new IllegalArgumentException("Comment ID must not be null");
        }
        if (feedbackId == null) {
            throw new IllegalArgumentException("Feedback ID must not be null");
        }
        if (authorId == null) {
            throw new IllegalArgumentException("Author ID must not be null");
        }
        if (createdAt == null) {
            throw new IllegalArgumentException("Created timestamp must not be null");
        }
        validateContent(content);

        this.id = id;
        this.feedbackId = feedbackId;
        this.authorId = authorId;
        this.content = content.trim();
        this.createdAt = createdAt;
    }

    private void validateContent(String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Comment content must not be null or blank");
        }
        if (content.trim().length() > MAX_CONTENT_LENGTH) {
            throw new IllegalArgumentException(
                    "Comment content must not exceed " + MAX_CONTENT_LENGTH + " characters"
            );
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Comment comment)) return false;
        return Objects.equals(id, comment.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}