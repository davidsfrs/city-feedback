package com.cityfeedback.backend.feedbackmanagement.domain.events;

import com.cityfeedback.backend.common.domain.events.DomainEvent;

import java.time.LocalDateTime;
import java.util.UUID;

public record CommentCreatedEvent(
        UUID commentId,
        UUID feedbackId,
        UUID authorId,
        LocalDateTime occurredAt
) implements DomainEvent {
}