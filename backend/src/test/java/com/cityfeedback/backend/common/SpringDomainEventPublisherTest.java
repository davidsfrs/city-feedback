package com.cityfeedback.backend.common;

import com.cityfeedback.backend.common.infrastructure.events.SpringDomainEventPublisher;
import com.cityfeedback.backend.feedbackmanagement.domain.events.DomainEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.FeedbackSubmittedEvent;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.mockito.Mockito.*;

class SpringDomainEventPublisherTest {

    private ApplicationEventPublisher springPublisher;
    private SpringDomainEventPublisher publisher;

    @BeforeEach
    void setUp() {
        springPublisher = mock(ApplicationEventPublisher.class);
        publisher = new SpringDomainEventPublisher(springPublisher);
    }

    @Test
    void shouldPublishDomainEventThroughSpring() {
        DomainEvent event = new FeedbackSubmittedEvent(
                UUID.randomUUID(),
                UUID.randomUUID(),
                UUID.randomUUID(),
                LocalDateTime.now()
        );

        publisher.publish(event);

        verify(springPublisher).publishEvent(event);
    }

    @Test
    void shouldPublishEachEventInCollection() {
        DomainEvent firstEvent = new FeedbackSubmittedEvent(
                UUID.randomUUID(),
                UUID.randomUUID(),
                UUID.randomUUID(),
                LocalDateTime.now()
        );

        DomainEvent secondEvent = new FeedbackSubmittedEvent(
                UUID.randomUUID(),
                UUID.randomUUID(),
                UUID.randomUUID(),
                LocalDateTime.now()
        );

        publisher.publishAll(java.util.List.of(firstEvent, secondEvent));

        verify(springPublisher).publishEvent(firstEvent);
        verify(springPublisher).publishEvent(secondEvent);
    }
}
