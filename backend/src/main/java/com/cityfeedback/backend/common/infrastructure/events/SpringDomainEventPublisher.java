package com.cityfeedback.backend.common.infrastructure.events;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.feedbackmanagement.domain.events.DomainEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Objects;

@Component
public class SpringDomainEventPublisher implements DomainEventPublisher {

    private final ApplicationEventPublisher springPublisher;

    public SpringDomainEventPublisher(
            ApplicationEventPublisher springPublisher
    ) {
        this.springPublisher = Objects.requireNonNull(springPublisher);
    }

    @Override
    public void publish(DomainEvent event) {
        springPublisher.publishEvent(
                Objects.requireNonNull(event)
        );
    }

    @Override
    public void publishAll(List<DomainEvent> events) {
        Objects.requireNonNull(events);

        events.forEach(this::publish);
    }
}
