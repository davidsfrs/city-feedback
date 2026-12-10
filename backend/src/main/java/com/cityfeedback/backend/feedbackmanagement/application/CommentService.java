package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.feedbackmanagement.application.exception.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.CommentRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackRepository;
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

    public Comment createComment(UUID feedbackId, UUID authorId, String content) {
        if (feedbackId == null) {
            throw new IllegalArgumentException("Feedback ID must not be null");
        }
        if (authorId == null) {
            throw new IllegalArgumentException("Author ID must not be null");
        }

        feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));

        Comment comment = new Comment(feedbackId, authorId, content);
        commentRepository.save(comment);
        return comment;
    }

    public Comment createCommentAsAuthor(
            UUID feedbackId,
            UUID authorId,
            UUID authenticatedUserId,
            String content
    ) {
        if (authenticatedUserId == null || authorId == null || !authenticatedUserId.equals(authorId)) {
            throw new AccessDeniedException("You are not allowed to post comments as another author");
        }
        return createComment(feedbackId, authorId, content);
    }

    public List<Comment> getCommentsByFeedbackId(UUID feedbackId) {
        if (feedbackId == null) {
            throw new IllegalArgumentException("Feedback ID must not be null");
        }

        feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));

        return commentRepository.findByFeedbackId(feedbackId);
    }

    public Comment getCommentById(UUID commentId, UUID requestingUserId) {
        if (commentId == null) {
            throw new IllegalArgumentException("Comment ID must not be null");
        }

        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found: " + commentId));

        if (requestingUserId != null && !comment.getAuthorId().equals(requestingUserId)) {
            throw new AccessDeniedException("You are not allowed to access this comment");
        }

        return comment;
    }
}