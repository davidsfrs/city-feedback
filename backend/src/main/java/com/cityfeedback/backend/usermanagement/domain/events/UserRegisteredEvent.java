package com.cityfeedback.backend.usermanagement.domain.events;


import com.cityfeedback.backend.common.domain.events.DomainEvent;

import java.time.LocalDateTime;
import java.util.UUID;

public record UserRegisteredEvent(
        UUID userId,
        LocalDateTime occurredAt
) implements DomainEvent {
}