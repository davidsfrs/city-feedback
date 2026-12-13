package com.cityfeedback.backend.feedbackmanagement.domain;

import com.cityfeedback.backend.common.domain.events.DomainEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.CommentCreatedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.FeedbackStatusChangedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.FeedbackSubmittedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InvalidFeedbackStatusTransitionException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class FeedbackTest {

    private Feedback createFeedback() {
        return new Feedback(
                "Kaputte Straßenlaterne",
                "Das geht jetzt schon seit Monaten so. Weserstraße, Ecke Pannierstraße.",
                UUID.randomUUID(),
                UUID.randomUUID()
        );
    }

    @Test
    void shouldCreateFeedbackWithValidData() {
        Feedback feedback = createFeedback();

        assertNotNull(feedback);
    }

    @Test
    void shouldStoreTitleAndDescription() {
        String title = "Kaputte Straßenlaterne";
        String description = "Das geht jetzt schon seit Monaten so. Weserstraße, Ecke Pannierstraße.";

        Feedback feedback = new Feedback(
                title,
                description,
                UUID.randomUUID(),
                UUID.randomUUID()
        );

        assertEquals(title, feedback.getTitle());
        assertEquals(description, feedback.getDescription());
    }

    @Test
    void shouldGenerateUuidAutomatically() {
        Feedback feedback = createFeedback();

        assertNotNull(feedback.getId());
        assertInstanceOf(UUID.class, feedback.getId());
    }

    @Test
    void shouldHaveSubmittedStatusAfterCreation() {
        Feedback feedback = createFeedback();

        Assertions.assertEquals(
                FeedbackStatus.SUBMITTED,
                feedback.getStatus()
        );
    }

    @Test
    void shouldRejectNullTitle() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        null,
                        "The streetlight is not working.",
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldRejectEmptyTitle() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "",
                        "The streetlight is not working.",
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldRejectBlankTitle() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "   ",
                        "The streetlight is not working.",
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldRejectNullDescription() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "Broken streetlight",
                        null,
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldRejectEmptyDescription() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "Broken streetlight",
                        "",
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldRejectBlankDescription() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "Broken streetlight",
                        "   ",
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldStoreCategoryId() {
        UUID citizenId = UUID.randomUUID();
        UUID categoryId = UUID.randomUUID();

        Feedback feedback = new Feedback(
                "Titel",
                "Beschreibung",
                citizenId,
                categoryId
        );

        assertEquals(categoryId, feedback.getCategoryId());
    }

    @Test
    void shouldRejectNullCategoryId() {
        UUID citizenId = UUID.randomUUID();

        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "Titel",
                        "Beschreibung",
                        citizenId,
                        null
                )
        );
    }

    @Test
    void shouldRejectNullCitizenId() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "Titel",
                        "Beschreibung",
                        null,
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldAcceptTitleWithExactly150Characters() {
        String title = "A".repeat(150);

        Feedback feedback = new Feedback(
                title,
                "The streetlight is not working.",
                UUID.randomUUID(),
                UUID.randomUUID()
        );

        assertEquals(title, feedback.getTitle());
    }

    @Test
    void shouldRejectTitleWithMoreThan150Characters() {
        String title = "A".repeat(151);

        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        title,
                        "The streetlight is not working.",
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    @Test
    void shouldAcceptDescriptionWithExactly5000Characters() {
        String description = "A".repeat(5000);

        Feedback feedback = new Feedback(
                "Broken streetlight",
                description,
                UUID.randomUUID(),
                UUID.randomUUID()
        );

        assertEquals(description, feedback.getDescription());
    }

    @Test
    void shouldRejectDescriptionWithMoreThan5000Characters() {
        String description = "A".repeat(5001);

        assertThrows(
                IllegalArgumentException.class,
                () -> new Feedback(
                        "Broken streetlight",
                        description,
                        UUID.randomUUID(),
                        UUID.randomUUID()
                )
        );
    }

    // Domain Event Tests

    @Test
    void shouldRegisterFeedbackSubmittedEventWhenCreated() {
        Feedback feedback = createFeedback();

        List<DomainEvent> events = feedback.getDomainEvents();

        assertEquals(1, events.size());
        assertInstanceOf(FeedbackSubmittedEvent.class, events.get(0));

        FeedbackSubmittedEvent event =
                (FeedbackSubmittedEvent) events.get(0);

        assertEquals(feedback.getId(), event.feedbackId());
        assertEquals(feedback.getCitizenId(), event.citizenId());
        assertEquals(feedback.getCategoryId(), event.categoryId());
        assertNotNull(event.occurredAt());
    }

    @Test
    void shouldRegisterStatusChangedEventWhenStatusChanges() {
        Feedback feedback = createFeedback();

        UUID citizenId = feedback.getCitizenId();
        FeedbackStatus previousStatus = feedback.getStatus();
        FeedbackStatus newStatus = FeedbackStatus.UNDER_REVIEW;

        feedback.changeStatus(newStatus);

        List<DomainEvent> events = feedback.getDomainEvents();

        assertEquals(2, events.size());

        FeedbackStatusChangedEvent event = events.stream()
                .filter(FeedbackStatusChangedEvent.class::isInstance)
                .map(FeedbackStatusChangedEvent.class::cast)
                .findFirst()
                .orElseThrow();

        assertEquals(feedback.getId(), event.feedbackId());
        assertEquals(citizenId, event.citizenId());
        assertEquals(previousStatus, event.previousStatus());
        assertEquals(newStatus, event.newStatus());
        assertNotNull(event.occurredAt());
    }

    @Test
    void shouldNotRegisterEventWhenStatusTransitionIsInvalid() {
        Feedback feedback = createFeedback();

        int eventsBefore = feedback.getDomainEvents().size();

        assertThrows(
                InvalidFeedbackStatusTransitionException.class,
                () -> feedback.changeStatus(FeedbackStatus.RESOLVED)
        );

        assertEquals(eventsBefore, feedback.getDomainEvents().size());
    }

    @Test
    void shouldClearDomainEventsWhenPulled() {
        Feedback feedback = createFeedback();

        List<DomainEvent> pulledEvents = feedback.pullDomainEvents();

        assertEquals(1, pulledEvents.size());
        assertInstanceOf(FeedbackSubmittedEvent.class, pulledEvents.get(0));

        assertTrue(feedback.getDomainEvents().isEmpty());
        assertTrue(feedback.pullDomainEvents().isEmpty());
    }

    // Comment Tests

    @Test
    void shouldAddCommentToFeedback() {
        Feedback feedback = createFeedback();
        UUID authorId = UUID.randomUUID();

        Comment comment = feedback.addComment(
                authorId,
                "Die Straßenlaterne funktioniert weiterhin nicht."
        );

        assertNotNull(comment);
        assertEquals(feedback.getId(), comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals(1, feedback.getComments().size());
        assertEquals(comment, feedback.getComments().get(0));
    }

    @Test
    void shouldRegisterCommentCreatedEventWhenCommentIsAdded() {
        Feedback feedback = createFeedback();
        feedback.pullDomainEvents();

        UUID authorId = UUID.randomUUID();

        Comment comment = feedback.addComment(
                authorId,
                "Die Straßenlaterne funktioniert weiterhin nicht."
        );

        List<DomainEvent> events = feedback.getDomainEvents();

        assertEquals(1, events.size());
        assertInstanceOf(CommentCreatedEvent.class, events.get(0));

        CommentCreatedEvent event =
                (CommentCreatedEvent) events.get(0);

        assertEquals(comment.getId(), event.commentId());
        assertEquals(feedback.getId(), event.feedbackId());
        assertEquals(authorId, event.authorId());
        assertNotNull(event.occurredAt());
    }

    @Test
    void shouldReturnUnmodifiableCommentsList() {
        Feedback feedback = createFeedback();

        feedback.addComment(
                UUID.randomUUID(),
                "Ein Testkommentar."
        );

        assertThrows(
                UnsupportedOperationException.class,
                () -> feedback.getComments().add(
                        new Comment(
                                feedback.getId(),
                                UUID.randomUUID(),
                                "Ein weiterer Kommentar."
                        )
                )
        );
    }

    @Test
    void shouldFindCommentById() {
        Feedback feedback = createFeedback();

        Comment comment = feedback.addComment(
                UUID.randomUUID(),
                "Ein Testkommentar."
        );

        Optional<Comment> result =
                feedback.findCommentById(comment.getId());

        assertTrue(result.isPresent());
        assertSame(comment, result.get());
    }

    @Test
    void shouldReturnEmptyWhenCommentIdDoesNotExist() {
        Feedback feedback = createFeedback();

        Optional<Comment> result =
                feedback.findCommentById(UUID.randomUUID());

        assertTrue(result.isEmpty());
    }

    @Test
    void shouldReturnEmptyWhenSearchingCommentWithNullId() {
        Feedback feedback = createFeedback();

        Optional<Comment> result =
                feedback.findCommentById(null);

        assertTrue(result.isEmpty());
    }
}
