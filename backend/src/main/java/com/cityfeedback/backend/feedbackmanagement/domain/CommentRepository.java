package com.cityfeedback.backend.feedbackmanagement.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CommentRepository {

    void save(Comment comment);

    Optional<Comment> findById(UUID id);

    List<Comment> findByFeedbackId(UUID feedbackId);
}