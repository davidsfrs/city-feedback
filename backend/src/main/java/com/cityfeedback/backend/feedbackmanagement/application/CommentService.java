package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.feedbackmanagement.application.exception.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.CommentRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackRepository;
import com.cityfeedback.backend.usermanagement.domain.UserRole;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final FeedbackRepository feedbackRepository;

    public CommentService(
            CommentRepository commentRepository,
            FeedbackRepository feedbackRepository
    ) {
        this.commentRepository = commentRepository;
        this.feedbackRepository = feedbackRepository;
    }


    public Comment createCommentAsAuthor(
            UUID feedbackId,
            UUID authorId,
            UUID authenticatedUserId,
            UserRole requestingUserRole,
            String content
    ) {
        if (authenticatedUserId == null
                || authorId == null
                || !authenticatedUserId.equals(authorId)
                || requestingUserRole == null) {
            throw new AccessDeniedException(
                    "You are not allowed to post comments as another author"
            );
        }

        if (feedbackId == null) {
            throw new IllegalArgumentException("Feedback ID must not be null");
        }

        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));

        boolean isStaffOrAdmin =
                requestingUserRole == UserRole.STAFF
                        || requestingUserRole == UserRole.ADMIN;

        boolean isCitizenOwner =
                requestingUserRole == UserRole.CITIZEN
                        && feedback.getCitizenId().equals(authenticatedUserId);

        if (!isStaffOrAdmin && !isCitizenOwner) {
            throw new AccessDeniedException(
                    "You are not allowed to comment on this feedback"
            );
        }

        Comment comment = new Comment(feedbackId, authorId, content);
        commentRepository.save(comment);

        return comment;
    }


    private Comment createComment(
            UUID feedbackId,
            UUID authorId,
            String content
    ) {
        if (feedbackId == null) {
            throw new IllegalArgumentException("Feedback ID must not be null");
        }

        feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));

        Comment comment = new Comment(feedbackId, authorId, content);
        commentRepository.save(comment);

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
            throw new AccessDeniedException("Authentication is required to access this comment");
        }

        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new CommentNotFoundException(commentId));

        boolean isStaffOrAdmin =
                requestingUserRole == UserRole.STAFF
                        || requestingUserRole == UserRole.ADMIN;

        boolean isAuthor = comment.getAuthorId().equals(requestingUserId);

        if (!isAuthor && !isStaffOrAdmin) {
            throw new AccessDeniedException("You are not allowed to access this comment");
        }

        return comment;
    }
}
