package com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.CommentRepository;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class InMemoryCommentRepository implements CommentRepository {

    private final Map<UUID, Comment> comments = new ConcurrentHashMap<>();

    @Override
    public void save(Comment comment) {
        if (comment == null) {
            throw new IllegalArgumentException("Comment must not be null");
        }
        comments.put(comment.getId(), comment);
    }

    @Override
    public Optional<Comment> findById(UUID id) {
        if (id == null) {
            return Optional.empty();
        }
        return Optional.ofNullable(comments.get(id));
    }

    @Override
    public List<Comment> findByFeedbackId(UUID feedbackId) {
        if (feedbackId == null) {
            return List.of();
        }
        return comments.values().stream()
                .filter(comment -> feedbackId.equals(comment.getFeedbackId()))
                .sorted(Comparator.comparing(Comment::getCreatedAt))
                .toList();
    }
}