package com.cityfeedback.backend.common.events;

import java.time.LocalDateTime;

public interface DomainEvent {

    LocalDateTime occurredAt();
}