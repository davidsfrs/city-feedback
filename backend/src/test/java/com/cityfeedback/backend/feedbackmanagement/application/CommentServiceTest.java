package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.feedbackmanagement.application.exception.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.CommentRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackRepository;
import com.cityfeedback.backend.usermanagement.domain.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class CommentServiceTest {

    private CommentService commentService;
    private InMemoryCommentRepository commentRepository;
    private InMemoryFeedbackRepository feedbackRepository;

    private UUID feedbackId;
    private UUID authorId;
    private UUID otherUserId;

    @BeforeEach
    void setUp() {
        commentRepository = new InMemoryCommentRepository();
        feedbackRepository = new InMemoryFeedbackRepository();

        commentService = new CommentService(
                commentRepository,
                feedbackRepository
        );

        authorId = UUID.randomUUID();
        otherUserId = UUID.randomUUID();

        Feedback feedback = createFeedback();

        feedbackId = feedback.getId();

        feedbackRepository.save(feedback);
    }

    // --------------------------------------------------
    // Comment creation
    // --------------------------------------------------

    @Test
    void shouldCreateCommentForExistingFeedback() {
        Comment comment = commentService.createCommentAsAuthor(
                feedbackId,
                authorId,
                authorId,
                "This is a test comment"
        );

        assertNotNull(comment);
        assertEquals(feedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals("This is a test comment", comment.getContent());

        List<Comment> comments =
                commentService.getCommentsByFeedbackId(feedbackId);

        assertEquals(1, comments.size());
        assertEquals(comment, comments.get(0));
    }

    @Test
    void shouldRejectCommentWhenFeedbackDoesNotExist() {
        UUID unknownFeedbackId = UUID.randomUUID();

        assertThrows(
                FeedbackNotFoundException.class,
                () -> commentService.createCommentAsAuthor(
                        unknownFeedbackId,
                        authorId,
                        authorId,
                        "This is a test comment"
                )
        );

        assertTrue(
                commentRepository.findByFeedbackId(unknownFeedbackId).isEmpty()
        );
    }

    @Test
    void shouldRejectCommentWhenAuthorDoesNotMatchAuthenticatedUser() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        feedbackId,
                        authorId,
                        otherUserId,
                        "This is a test comment"
                )
        );

        assertTrue(commentRepository.findByFeedbackId(feedbackId).isEmpty());
    }

    @Test
    void shouldRejectCommentWhenAuthenticatedUserIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        feedbackId,
                        authorId,
                        null,
                        "This is a test comment"
                )
        );
    }

    @Test
    void shouldRejectCommentWhenAuthorIdIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        feedbackId,
                        null,
                        authorId,
                        "This is a test comment"
                )
        );
    }

    // --------------------------------------------------
    // Comment retrieval by feedback
    // --------------------------------------------------

    @Test
    void shouldRetrieveCommentsByFeedbackId() {
        commentService.createCommentAsAuthor(
                feedbackId,
                authorId,
                authorId,
                "First comment"
        );

        commentService.createCommentAsAuthor(
                feedbackId,
                otherUserId,
                otherUserId,
                "Second comment"
        );

        List<Comment> comments =
                commentService.getCommentsByFeedbackId(feedbackId);

        assertEquals(2, comments.size());
    }

    @Test
    void shouldRejectRetrievalWhenFeedbackDoesNotExist() {
        UUID unknownFeedbackId = UUID.randomUUID();

        assertThrows(
                FeedbackNotFoundException.class,
                () -> commentService.getCommentsByFeedbackId(unknownFeedbackId)
        );
    }

    // --------------------------------------------------
    // Comment retrieval by ID: Citizen
    // --------------------------------------------------

    @Test
    void shouldAllowCitizenToRetrieveOwnComment() {
        Comment comment = createComment();

        Comment retrievedComment = commentService.getCommentById(
                comment.getId(),
                authorId,
                UserRole.CITIZEN
        );

        assertEquals(comment, retrievedComment);
    }

    @Test
    void shouldRejectCitizenAccessToAnotherUsersComment() {
        Comment comment = createComment();

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentById(
                        comment.getId(),
                        otherUserId,
                        UserRole.CITIZEN
                )
        );
    }

    // --------------------------------------------------
    // Comment retrieval by ID: Staff and Admin
    // --------------------------------------------------

    @Test
    void shouldAllowStaffToRetrieveAnotherUsersComment() {
        Comment comment = createComment();

        Comment retrievedComment = commentService.getCommentById(
                comment.getId(),
                otherUserId,
                UserRole.STAFF
        );

        assertEquals(comment, retrievedComment);
    }

    @Test
    void shouldAllowAdminToRetrieveAnotherUsersComment() {
        Comment comment = createComment();

        Comment retrievedComment = commentService.getCommentById(
                comment.getId(),
                otherUserId,
                UserRole.ADMIN
        );

        assertEquals(comment, retrievedComment);
    }

    // --------------------------------------------------
    // Authentication and validation
    // --------------------------------------------------

    @Test
    void shouldRejectAccessWhenRequestingUserIsNull() {
        Comment comment = createComment();

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentById(
                        comment.getId(),
                        null,
                        UserRole.STAFF
                )
        );
    }

    @Test
    void shouldRejectAccessWhenUserRoleIsNull() {
        Comment comment = createComment();

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentById(
                        comment.getId(),
                        authorId,
                        null
                )
        );
    }

    @Test
    void shouldThrowIllegalArgumentExceptionWhenCommentIdIsNull() {
        assertThrows(
                IllegalArgumentException.class,
                () -> commentService.getCommentById(
                        null,
                        authorId,
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldThrowCommentNotFoundExceptionWhenCommentDoesNotExist() {
        UUID unknownCommentId = UUID.randomUUID();

        assertThrows(
                CommentNotFoundException.class,
                () -> commentService.getCommentById(
                        unknownCommentId,
                        authorId,
                        UserRole.CITIZEN
                )
        );
    }

    // --------------------------------------------------
    // Test helpers
    // --------------------------------------------------

    private Comment createComment() {
        return commentService.createCommentAsAuthor(
                feedbackId,
                authorId,
                authorId,
                "This is a test comment"
        );
    }

    private Feedback createFeedback() {
        return new Feedback(
                "Test feedback",
                "Test description",
                authorId,
                UUID.randomUUID()
        );
    }

    private static class InMemoryCommentRepository
            implements CommentRepository {

        private final Map<UUID, Comment> comments = new HashMap<>();

        @Override
        public void save(Comment comment) {
            comments.put(comment.getId(), comment);
        }

        @Override
        public Optional<Comment> findById(UUID id) {
            return Optional.ofNullable(comments.get(id));
        }

        @Override
        public List<Comment> findByFeedbackId(UUID feedbackId) {
            return comments.values().stream()
                    .filter(comment ->
                            comment.getFeedbackId().equals(feedbackId))
                    .toList();
        }
    }
}