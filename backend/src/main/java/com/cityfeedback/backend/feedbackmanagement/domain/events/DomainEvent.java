package com.cityfeedback.backend.feedbackmanagement.domain.events;

import java.time.LocalDateTime;

public interface DomainEvent {

    LocalDateTime occurredAt();
}