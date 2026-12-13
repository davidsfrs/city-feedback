package com.cityfeedback.backend.feedbackmanagement.domain.repositories;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FeedbackRepository {

    void save(Feedback feedback);

    Optional<Feedback> findById(UUID id);

    Optional<Feedback> findByCommentId(UUID commentId);

    List<Feedback> findAll();

    List<Feedback> findByCitizenId(UUID citizenId);
}