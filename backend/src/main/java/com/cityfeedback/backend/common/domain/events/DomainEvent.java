package com.cityfeedback.backend.common.domain.events;

import java.time.LocalDateTime;

public interface DomainEvent {

    LocalDateTime occurredAt();
}
