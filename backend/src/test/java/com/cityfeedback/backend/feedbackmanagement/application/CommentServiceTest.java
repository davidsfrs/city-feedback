package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.services.CommentService;
import com.cityfeedback.backend.feedbackmanagement.domain.events.CommentAddedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.CommentRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryCommentRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackRepository;
import com.cityfeedback.backend.usermanagement.domain.model.UserRole;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

class CommentServiceTest {

    private CommentRepository commentRepository;
    private FeedbackRepository feedbackRepository;
    private CommentService commentService;

    private UUID authorId;
    private UUID otherUserId;
    private UUID feedbackId;

    private DomainEventPublisher domainEventPublisher;

    @BeforeEach
    void setUp() {
        commentRepository = new InMemoryCommentRepository();
        feedbackRepository = new InMemoryFeedbackRepository();
        domainEventPublisher = mock(DomainEventPublisher.class);

        commentService = new CommentService(
                commentRepository,
                feedbackRepository,
                domainEventPublisher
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
    void shouldCreateCommentAsAuthenticatedCitizenOnOwnFeedback() {
        Comment comment = commentService.createCommentAsAuthor(
                feedbackId,
                authorId,
                authorId,
                UserRole.CITIZEN,
                "This is a test comment"
        );

        assertNotNull(comment.getId());
        assertEquals(feedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals("This is a test comment", comment.getContent());

        assertTrue(commentRepository.findById(comment.getId()).isPresent());
    }

    @Test
    void shouldCreateCommentAsStaffOnAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        Comment comment = commentService.createCommentAsAuthor(
                anotherFeedbackId,
                authorId,
                authorId,
                UserRole.STAFF,
                "Staff comment"
        );

        assertEquals(anotherFeedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals("Staff comment", comment.getContent());
    }

    @Test
    void shouldCreateCommentAsAdminOnAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        Comment comment = commentService.createCommentAsAuthor(
                anotherFeedbackId,
                authorId,
                authorId,
                UserRole.ADMIN,
                "Admin comment"
        );

        assertEquals(anotherFeedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
    }

    @Test
    void shouldRejectCitizenCreatingCommentOnAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        anotherFeedbackId,
                        authorId,
                        authorId,
                        UserRole.CITIZEN,
                        "Unauthorized comment"
                )
        );

        assertTrue(
                commentRepository.findByFeedbackId(anotherFeedbackId).isEmpty()
        );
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
                        UserRole.CITIZEN,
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
                        UserRole.CITIZEN,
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
                        UserRole.CITIZEN,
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
                        UserRole.CITIZEN,
                        "Test comment"
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentWhenUserRoleIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        feedbackId,
                        authorId,
                        authorId,
                        null,
                        "Test comment"
                )
        );
    }

    @Test
    void shouldPublishCommentAddedEventAfterSavingComment() {
        // Act
        Comment comment = commentService.createCommentAsAuthor(
                feedbackId,
                authorId,
                authorId,
                UserRole.CITIZEN,
                "This is a test comment"
        );

        // Assert: Comment was saved
        assertTrue(commentRepository.findById(comment.getId()).isPresent());

        // Assert: CommentAddedEvent was published
        verify(domainEventPublisher).publishAll(argThat(events ->
                events.size() == 1
                        && events.get(0) instanceof CommentAddedEvent
        ));
    }

    @Test
    void shouldNotPublishEventWhenSavingCommentFails() {
        // Arrange
        CommentRepository failingRepository = mock(CommentRepository.class);

        doThrow(new RuntimeException("Database error"))
                .when(failingRepository)
                .save(any(Comment.class));

        CommentService service = new CommentService(
                failingRepository,
                feedbackRepository,
                domainEventPublisher
        );

        // Act & Assert
        assertThrows(RuntimeException.class, () ->
                service.createCommentAsAuthor(
                        feedbackId,
                        authorId,
                        authorId,
                        UserRole.CITIZEN,
                        "This is a test comment"
                )
        );

        verifyNoInteractions(domainEventPublisher);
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
                UserRole.CITIZEN,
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

    @Test
    void shouldAllowFeedbackOwnerToRetrieveCommentWrittenByStaff() {
        UUID staffId = UUID.randomUUID();

        Comment staffComment = new Comment(
                feedbackId,
                staffId,
                "We are currently reviewing this feedback."
        );

        commentRepository.save(staffComment);

        Comment result = commentService.getCommentById(
                staffComment.getId(),
                authorId,
                UserRole.CITIZEN
        );

        assertEquals(staffComment.getId(), result.getId());
        assertEquals(staffId, result.getAuthorId());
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
