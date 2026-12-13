
package com.cityfeedback.backend.feedbackmanagement.domain;

import com.cityfeedback.backend.feedbackmanagement.domain.events.CommentAddedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.DomainEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class CommentTest {

    @Test
    void shouldCreateValidCommentAndSetCreatedAt() {
        UUID feedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        LocalDateTime beforeCreation = LocalDateTime.now().minusSeconds(1);

        Comment comment = new Comment(
                feedbackId,
                authorId,
                "  Das Problem wurde behoben.  "
        );

        assertNotNull(comment.getId());
        assertEquals(feedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals("Das Problem wurde behoben.", comment.getContent());
        assertNotNull(comment.getCreatedAt());
        assertFalse(comment.getCreatedAt().isBefore(beforeCreation));
    }

    @Test
    void shouldRejectNullOrBlankContent() {
        UUID feedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();

        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(feedbackId, authorId, null)
        );
        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(feedbackId, authorId, "")
        );
        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(feedbackId, authorId, "   ")
        );
    }

    @Test
    void shouldRejectContentExceedingMaxLength() {
        UUID feedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        String tooLongContent = "a".repeat(Comment.MAX_CONTENT_LENGTH + 1);

        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(feedbackId, authorId, tooLongContent)
        );
    }

    @Test
    void shouldRejectNullFeedbackIdOrAuthorId() {
        UUID validId = UUID.randomUUID();

        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(null, validId, "Gültiger Kommentar")
        );
        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(validId, null, "Gültiger Kommentar")
        );
    }

    @Test
    void shouldRejectNullId() {
        UUID feedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();

        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(
                        null,
                        feedbackId,
                        authorId,
                        "Gültiger Kommentar",
                        LocalDateTime.now()
                )
        );
    }

    @Test
    void shouldRejectNullCreatedAt() {
        UUID id = UUID.randomUUID();
        UUID feedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();

        assertThrows(
                IllegalArgumentException.class,
                () -> new Comment(
                        id,
                        feedbackId,
                        authorId,
                        "Gültiger Kommentar",
                        null
                )
        );
    }

    @Test
    void shouldAcceptContentWithExactly1000Characters() {
        String content = "A".repeat(Comment.MAX_CONTENT_LENGTH);

        Comment comment = new Comment(
                UUID.randomUUID(),
                UUID.randomUUID(),
                content
        );

        assertEquals(content, comment.getContent());
        assertEquals(Comment.MAX_CONTENT_LENGTH, comment.getContent().length());
    }

    // Domain Event Tests

    @Test
    void shouldRegisterCommentAddedEventWhenCreated() {
        UUID feedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();

        Comment comment = new Comment(
                feedbackId,
                authorId,
                "Das Problem wurde behoben."
        );

        List<DomainEvent> events = comment.getDomainEvents();

        assertEquals(1, events.size());
        assertInstanceOf(CommentAddedEvent.class, events.get(0));
    }

    @Test
    void shouldRegisterCommentAddedEventWithCorrectData() {
        UUID feedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();

        Comment comment = new Comment(
                feedbackId,
                authorId,
                "Das Problem wurde behoben."
        );

        CommentAddedEvent event = (CommentAddedEvent)
                comment.getDomainEvents().get(0);

        assertEquals(comment.getId(), event.commentId());
        assertEquals(feedbackId, event.feedbackId());
        assertEquals(authorId, event.authorId());
        assertNotNull(event.occurredAt());
    }

    @Test
    void shouldClearDomainEventsWhenPulled() {
        Comment comment = new Comment(
                UUID.randomUUID(),
                UUID.randomUUID(),
                "Das Problem wurde behoben."
        );

        List<DomainEvent> pulledEvents = comment.pullDomainEvents();

        assertEquals(1, pulledEvents.size());
        assertInstanceOf(CommentAddedEvent.class, pulledEvents.get(0));

        assertTrue(comment.getDomainEvents().isEmpty());
        assertTrue(comment.pullDomainEvents().isEmpty());
    }
}
