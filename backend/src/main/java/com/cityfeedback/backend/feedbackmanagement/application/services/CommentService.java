package com.cityfeedback.backend.feedbackmanagement.application.services;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.common.domain.events.DomainEvent;
import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.application.commands.CreateCommentCommand;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.CommentRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final FeedbackRepository feedbackRepository;
    private final DomainEventPublisher domainEventPublisher;

    public CommentService(
            CommentRepository commentRepository,
            FeedbackRepository feedbackRepository,
            DomainEventPublisher domainEventPublisher
    ) {
        this.commentRepository = commentRepository;
        this.feedbackRepository = feedbackRepository;
        this.domainEventPublisher = domainEventPublisher;
    }

    public Comment createCommentAsAuthor(CreateCommentCommand command) {
        if (command.authenticatedUserId() == null
                || command.authorId() == null
                || !command.authenticatedUserId().equals(command.authorId())
                || command.requestingUserRole() == null) {
            throw new AccessDeniedException(
                    "You are not allowed to post comments as another author"
            );
        }

        if (command.feedbackId() == null) {
            throw new IllegalArgumentException("Feedback ID must not be null");
        }

        Feedback feedback = feedbackRepository.findById(command.feedbackId())
                .orElseThrow(() -> new FeedbackNotFoundException(command.feedbackId()));

        boolean isStaffOrAdmin =
                command.requestingUserRole() == UserRole.STAFF
                        || command.requestingUserRole() == UserRole.ADMIN;

        boolean isCitizenOwner =
                command.requestingUserRole() == UserRole.CITIZEN
                        && feedback.getCitizenId().equals(command.authenticatedUserId());

        if (!isStaffOrAdmin && !isCitizenOwner) {
            throw new AccessDeniedException(
                    "You are not allowed to comment on this feedback"
            );
        }

        Comment comment = new Comment(
                command.feedbackId(),
                command.authorId(),
                command.content()
        );

        commentRepository.save(comment);

        List<DomainEvent> events = comment.pullDomainEvents();
        domainEventPublisher.publishAll(events);

        return comment;
    }

    public List<Comment> getCommentsByFeedbackId(
            UUID feedbackId,
            UUID requestingUserId,
            UserRole requestingUserRole
    ) {
        if (feedbackId == null) {
            throw new IllegalArgumentException("Feedback ID must not be null");
        }

        if (requestingUserId == null || requestingUserRole == null) {
            throw new AccessDeniedException(
                    "Authentication is required to access comments"
            );
        }

        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));

        boolean isStaffOrAdmin =
                requestingUserRole == UserRole.STAFF
                        || requestingUserRole == UserRole.ADMIN;

        boolean isCitizenOwner =
                requestingUserRole == UserRole.CITIZEN
                        && feedback.getCitizenId().equals(requestingUserId);

        if (!isStaffOrAdmin && !isCitizenOwner) {
            throw new AccessDeniedException(
                    "You are not allowed to access comments of this feedback"
            );
        }

        return commentRepository.findByFeedbackId(feedbackId);
    }

    public Comment getCommentById(
            UUID commentId,
            UUID requestingUserId,
            UserRole requestingUserRole
    ) {
        if (commentId == null) {
            throw new IllegalArgumentException("Comment ID must not be null");
        }

        if (requestingUserId == null || requestingUserRole == null) {
            throw new AccessDeniedException(
                    "Authentication is required to access this comment"
            );
        }

        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new CommentNotFoundException(commentId));

        Feedback feedback = feedbackRepository.findById(comment.getFeedbackId())
                .orElseThrow(() -> new FeedbackNotFoundException(comment.getFeedbackId()));

        boolean isStaffOrAdmin =
                requestingUserRole == UserRole.STAFF
                        || requestingUserRole == UserRole.ADMIN;

        boolean isCitizenOwner =
                requestingUserRole == UserRole.CITIZEN
                        && feedback.getCitizenId().equals(requestingUserId);

        if (!isStaffOrAdmin && !isCitizenOwner) {
            throw new AccessDeniedException(
                    "You are not allowed to access this comment"
            );
        }

        return comment;
    }
}
