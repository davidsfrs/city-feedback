package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.application.commands.CreateCommentCommand;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.services.CommentService;
import com.cityfeedback.backend.feedbackmanagement.domain.events.CommentCreatedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

class CommentServiceTest {

    private FeedbackRepository feedbackRepository;
    private DomainEventPublisher domainEventPublisher;
    private CommentService commentService;

    private UUID authorId;
    private UUID otherUserId;
    private UUID feedbackId;

    @BeforeEach
    void setUp() {
        feedbackRepository = new InMemoryFeedbackRepository();
        domainEventPublisher = mock(DomainEventPublisher.class);

        commentService = new CommentService(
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
                createCommand(
                        feedbackId,
                        authorId,
                        authorId,
                        UserRole.CITIZEN,
                        "This is a test comment"
                )
        );

        assertNotNull(comment.getId());
        assertEquals(feedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals("This is a test comment", comment.getContent());

        Feedback savedFeedback = feedbackRepository.findById(feedbackId)
                .orElseThrow();

        assertEquals(1, savedFeedback.getComments().size());
        assertEquals(comment.getId(), savedFeedback.getComments().get(0).getId());
    }

    @Test
    void shouldCreateCommentAsStaffOnAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        Comment comment = commentService.createCommentAsAuthor(
                createCommand(
                        anotherFeedbackId,
                        authorId,
                        authorId,
                        UserRole.STAFF,
                        "Staff comment"
                )
        );

        assertEquals(anotherFeedbackId, comment.getFeedbackId());
        assertEquals(authorId, comment.getAuthorId());
        assertEquals("Staff comment", comment.getContent());
    }

    @Test
    void shouldCreateCommentAsAdminOnAnotherUsersFeedback() {
        UUID anotherFeedbackId = createAndSaveFeedback(otherUserId);

        Comment comment = commentService.createCommentAsAuthor(
                createCommand(
                        anotherFeedbackId,
                        authorId,
                        authorId,
                        UserRole.ADMIN,
                        "Admin comment"
                )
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
                        createCommand(
                                anotherFeedbackId,
                                authorId,
                                authorId,
                                UserRole.CITIZEN,
                                "Unauthorized comment"
                        )
                )
        );

        Feedback feedback = feedbackRepository.findById(anotherFeedbackId)
                .orElseThrow();

        assertTrue(feedback.getComments().isEmpty());
    }

    @Test
    void shouldThrowFeedbackNotFoundWhenCreatingCommentForUnknownFeedback() {
        UUID unknownFeedbackId = UUID.randomUUID();

        assertThrows(
                FeedbackNotFoundException.class,
                () -> commentService.createCommentAsAuthor(
                        createCommand(
                                unknownFeedbackId,
                                authorId,
                                authorId,
                                UserRole.CITIZEN,
                                "Test comment"
                        )
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentAsAnotherAuthor() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        createCommand(
                                feedbackId,
                                otherUserId,
                                authorId,
                                UserRole.CITIZEN,
                                "Test comment"
                        )
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentWhenAuthenticatedUserIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        createCommand(
                                feedbackId,
                                authorId,
                                null,
                                UserRole.CITIZEN,
                                "Test comment"
                        )
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentWhenAuthorIdIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        createCommand(
                                feedbackId,
                                null,
                                authorId,
                                UserRole.CITIZEN,
                                "Test comment"
                        )
                )
        );
    }

    @Test
    void shouldRejectCreatingCommentWhenUserRoleIsNull() {
        assertThrows(
                AccessDeniedException.class,
                () -> commentService.createCommentAsAuthor(
                        createCommand(
                                feedbackId,
                                authorId,
                                authorId,
                                null,
                                "Test comment"
                        )
                )
        );
    }

    @Test
    void shouldPublishCommentCreatedEventAfterSavingFeedback() {
        Comment comment = commentService.createCommentAsAuthor(
                createCommand(
                        feedbackId,
                        authorId,
                        authorId,
                        UserRole.CITIZEN,
                        "This is a test comment"
                )
        );

        Feedback savedFeedback = feedbackRepository.findById(feedbackId)
                .orElseThrow();

        assertTrue(savedFeedback.getComments().stream()
                .anyMatch(savedComment -> savedComment.getId().equals(comment.getId())));

        verify(domainEventPublisher).publishAll(argThat(events ->
                events.size() == 1
                        && events.get(0) instanceof CommentCreatedEvent event
                        && event.commentId().equals(comment.getId())
                        && event.feedbackId().equals(feedbackId)
                        && event.authorId().equals(authorId)
        ));
    }

    @Test
    void shouldNotPublishEventWhenSavingFeedbackFails() {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow();

        FeedbackRepository failingRepository = mock(FeedbackRepository.class);

        when(failingRepository.findById(feedbackId))
                .thenReturn(Optional.of(feedback));

        doThrow(new RuntimeException("Database error"))
                .when(failingRepository)
                .save(feedback);

        CommentService service = new CommentService(
                failingRepository,
                domainEventPublisher
        );

        assertThrows(
                RuntimeException.class,
                () -> service.createCommentAsAuthor(
                        createCommand(
                                feedbackId,
                                authorId,
                                authorId,
                                UserRole.CITIZEN,
                                "This is a test comment"
                        )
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
                createCommand(
                        feedbackId,
                        authorId,
                        authorId,
                        UserRole.CITIZEN,
                        "My comment"
                )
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

        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow();

        Comment staffComment = feedback.addComment(
                staffId,
                "We are currently reviewing this feedback."
        );

        feedbackRepository.save(feedback);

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

    private CreateCommentCommand createCommand(
            UUID feedbackId,
            UUID authorId,
            UUID authenticatedUserId,
            UserRole requestingUserRole,
            String content
    ) {
        return new CreateCommentCommand(
                feedbackId,
                authorId,
                authenticatedUserId,
                requestingUserRole,
                content
        );
    }

    private Feedback createFeedback(UUID citizenId) {
        Feedback feedback = new Feedback(
                "Test feedback",
                "Test description",
                citizenId,
                UUID.randomUUID()
        );

        // Das FeedbackSubmittedEvent wird in diesen Tests nicht benötigt.
        feedback.pullDomainEvents();

        return feedback;
    }

    private UUID createAndSaveFeedback(UUID citizenId) {
        Feedback feedback = createFeedback(citizenId);
        feedbackRepository.save(feedback);

        return feedback.getId();
    }

    private Comment createAndSaveComment() {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow();

        Comment comment = feedback.addComment(
                authorId,
                "Test comment"
        );

        feedbackRepository.save(feedback);

        return comment;
    }
}
