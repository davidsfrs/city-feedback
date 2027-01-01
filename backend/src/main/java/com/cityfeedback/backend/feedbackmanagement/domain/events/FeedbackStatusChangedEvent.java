package com.cityfeedback.backend.feedbackmanagement.domain.events;

import com.cityfeedback.backend.common.domain.events.DomainEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import java.time.LocalDateTime;
import java.util.UUID;

public record FeedbackStatusChangedEvent(
        UUID feedbackId,
        UUID citizenId,
        FeedbackStatus previousStatus,
        FeedbackStatus newStatus,
        LocalDateTime occurredAt)
        implements DomainEvent {}
