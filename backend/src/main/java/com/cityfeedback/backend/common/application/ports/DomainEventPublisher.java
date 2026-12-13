package com.cityfeedback.backend.common.application.ports;

import com.cityfeedback.backend.common.domain.events.DomainEvent;

import java.util.List;

public interface DomainEventPublisher {

    void publish(DomainEvent event);

    void publishAll(List<DomainEvent> events);
}
