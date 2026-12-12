package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.feedbackmanagement.application.exception.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.CommentRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryCommentRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackRepository;
import com.cityfeedback.backend.usermanagement.domain.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class CommentServiceTest {

    private CommentRepository commentRepository;
    private FeedbackRepository feedbackRepository;
    private CommentService commentService;

    private UUID authorId;
    private UUID otherUserId;
    private UUID feedbackId;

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

        Feedback feedback = createFeedback(authorId);
        feedbackId = feedback.getId();

        feedbackRepository.save(feedback);
    }

    // -------------------------------------------------------------------------
    // Create comment
    // -------------------------------------------------------------------------

    @Test
    void shouldCreateCommentAsAuthenticatedAuthor() {
        Comment comment = commentService.createCommentAsAuthor(
                feedbackId,
                authorId,
                authorId,
                "This is a test comment"
        );

        assertNotNull(comment.getId());
        assertEquals(feedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals("This is a test comment", comment.getContent());

        assertTrue(commentRepository.findById(comment.getId()).isPresent());
    }

    @Test
    void shouldThrowFeedbackNotFoundWhenCreatingCommentForUnknownFeedback() {
        UUID unknownFeedbackId = UUID.randomUUID();

        assertThrows(
                FeedbackNotFoundException.class,
                () -> commentService.createCommentAsAuthor(
                        unknownFeedbackId,
                        authorId,
                        authorId,
                        "Test comment"
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentAsAnotherAuthor() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        feedbackId,
                        otherUserId,
                        authorId,
                        "Test comment"
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentWhenAuthenticatedUserIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        feedbackId,
                        authorId,
                        null,
                        "Test comment"
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentWhenAuthorIdIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        feedbackId,
                        null,
                        authorId,
                        "Test comment"
                )
        );
    }

    // -------------------------------------------------------------------------
    // Get comments by feedback ID
    // -------------------------------------------------------------------------

    @Test
    void shouldRetrieveCommentsOfOwnFeedbackAsCitizen() {
        Comment comment = commentService.createCommentAsAuthor(
                feedbackId,
                authorId,
                authorId,
                "My comment"
        );

        List<Comment> comments = commentService.getCommentsByFeedbackId(
                feedbackId,
                authorId,
                UserRole.CITIZEN
        );

        assertEquals(1, comments.size());
        assertEquals(comment.getId(), comments.get(0).getId());
    }

    @Test
    void shouldRejectCitizenAccessToCommentsOfAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentsByFeedbackId(
                        anotherFeedbackId,
                        authorId,
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldAllowStaffToRetrieveCommentsOfAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        assertDoesNotThrow(
                () -> commentService.getCommentsByFeedbackId(
                        anotherFeedbackId,
                        authorId,
                        UserRole.STAFF
                )
        );
    }

    @Test
    void shouldAllowAdminToRetrieveCommentsOfAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        assertDoesNotThrow(
                () -> commentService.getCommentsByFeedbackId(
                        anotherFeedbackId,
                        authorId,
                        UserRole.ADMIN
                )
        );
    }

    @Test
    void shouldRejectRetrievingCommentsWhenRequestingUserIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentsByFeedbackId(
                        feedbackId,
                        null,
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectRetrievingCommentsWhenUserRoleIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentsByFeedbackId(
                        feedbackId,
                        authorId,
                        null
                )
        );
    }

    @Test
    void shouldThrowFeedbackNotFoundWhenRetrievingCommentsForUnknownFeedback() {
        UUID unknownFeedbackId = UUID.randomUUID();

        assertThrows(
                FeedbackNotFoundException.class,
                () -> commentService.getCommentsByFeedbackId(
                        unknownFeedbackId,
                        authorId,
                        UserRole.CITIZEN
                )
        );
    }

    // -------------------------------------------------------------------------
    // Get comment by ID
    // -------------------------------------------------------------------------

    @Test
    void shouldAllowCitizenToRetrieveOwnComment() {
        Comment comment = createAndSaveComment();

        Comment result = commentService.getCommentById(
                comment.getId(),
                authorId,
                UserRole.CITIZEN
        );

        assertEquals(comment.getId(), result.getId());
    }

    @Test
    void shouldRejectCitizenAccessToAnotherUsersComment() {
        Comment comment = createAndSaveComment();

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentById(
                        comment.getId(),
                        otherUserId,
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldAllowStaffToRetrieveAnotherUsersComment() {
        Comment comment = createAndSaveComment();

        Comment result = commentService.getCommentById(
                comment.getId(),
                otherUserId,
                UserRole.STAFF
        );

        assertEquals(comment.getId(), result.getId());
    }

    @Test
    void shouldAllowAdminToRetrieveAnotherUsersComment() {
        Comment comment = createAndSaveComment();

        Comment result = commentService.getCommentById(
                comment.getId(),
                otherUserId,
                UserRole.ADMIN
        );

        assertEquals(comment.getId(), result.getId());
    }

    @Test
    void shouldRejectRetrievingCommentWhenRequestingUserIsNull() {
        Comment comment = createAndSaveComment();

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.getCommentById(
                        comment.getId(),
                        null,
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectRetrievingCommentWhenUserRoleIsNull() {
        Comment comment = createAndSaveComment();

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
    void shouldThrowCommentNotFoundWhenCommentDoesNotExist() {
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

    // -------------------------------------------------------------------------
    // Test helpers
    // -------------------------------------------------------------------------

    private Feedback createFeedback(UUID citizenId) {
        return new Feedback(
                "Test feedback",
                "Test description",
                citizenId,
                UUID.randomUUID()
        );
    }

    private UUID createAndSaveFeedback(UUID citizenId) {
        Feedback feedback = createFeedback(citizenId);
        feedbackRepository.save(feedback);
        return feedback.getId();
    }

    private Comment createAndSaveComment() {
        Comment comment = new Comment(
                feedbackId,
                authorId,
                "Test comment"
        );

        commentRepository.save(comment);
        return comment;
    }
}