package com.cityfeedback.backend.feedbackmanagement.domain.events;

import java.time.LocalDateTime;
import java.util.UUID;

public record FeedbackSubmittedEvent(
        UUID feedbackId,
        UUID citizenId,
        UUID categoryId,
        LocalDateTime occurredAt
) implements DomainEvent {
}