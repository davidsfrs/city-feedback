package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.feedbackmanagement.application.exception.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.CommentRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryCommentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import static org.junit.jupiter.api.Assertions.*;

class CommentServiceTest {

    private CommentRepository commentRepository;
    private StubFeedbackRepository feedbackRepository;
    private CommentService commentService;

    @BeforeEach
    void setUp() {
        commentRepository = new InMemoryCommentRepository();
        feedbackRepository = new StubFeedbackRepository();
        commentService = new CommentService(commentRepository, feedbackRepository);
    }

    @Test
    void shouldCreateCommentForExistingFeedbackAndRetrieveByFeedbackId() {
        UUID citizenId = UUID.randomUUID();
        UUID categoryId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();
        Feedback feedback = new Feedback("Straßenlaterne defekt", "Lampe flackert nachts", citizenId, categoryId);
        feedbackRepository.save(feedback);

        Comment created = commentService.createComment(feedback.getId(), authorId, "Wird geprüft.");

        assertNotNull(created.getId());
        assertEquals(feedback.getId(), created.getFeedbackId());
        assertEquals(authorId, created.getAuthorId());
        assertEquals("Wird geprüft.", created.getContent());

        List<Comment> comments = commentService.getCommentsByFeedbackId(feedback.getId());
        assertEquals(1, comments.size());
        assertEquals(created.getId(), comments.get(0).getId());
    }

    @Test
    void shouldRejectCommentWhenFeedbackDoesNotExist() {
        UUID nonExistentFeedbackId = UUID.randomUUID();
        UUID authorId = UUID.randomUUID();

        assertThrows(
                FeedbackNotFoundException.class,
                () -> commentService.createComment(nonExistentFeedbackId, authorId, "Kommentar ohne Feedback")
        );
    }

    @Test
    void shouldRejectWhenAuthorDoesNotMatchAuthenticatedUser() {
        UUID citizenId = UUID.randomUUID();
        UUID categoryId = UUID.randomUUID();
        UUID actualAuthorId = UUID.randomUUID();
        UUID otherUserId = UUID.randomUUID();
        Feedback feedback = new Feedback("Schlagloch", "Tiefer Riss auf der Fahrbahn", citizenId, categoryId);
        feedbackRepository.save(feedback);

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(feedback.getId(), actualAuthorId, otherUserId, "Unbefugt")
        );
    }

    private static class StubFeedbackRepository implements FeedbackRepository {
        private final ConcurrentHashMap<UUID, Feedback> store = new ConcurrentHashMap<>();

        @Override
        public void save(Feedback feedback) {
            store.put(feedback.getId(), feedback);
        }

        @Override
        public Optional<Feedback> findById(UUID id) {
            return Optional.ofNullable(store.get(id));
        }

        @Override
        public List<Feedback> findAll() {
            return List.copyOf(store.values());
        }

        @Override
        public List<Feedback> findByCitizenId(UUID citizenId) {
            return store.values().stream()
                    .filter(f -> citizenId.equals(f.getCitizenId()))
                    .toList();
        }
    }
}