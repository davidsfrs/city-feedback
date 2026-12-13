package com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import org.springframework.stereotype.Repository;

import java.util.*;

@Repository
public class InMemoryFeedbackRepository implements FeedbackRepository {

    private final Map<UUID, Feedback> feedbacks = new HashMap<>();

    @Override
    public void save(Feedback feedback) {
        if (feedback == null) {
            throw new IllegalArgumentException("Feedback must not be null");
        }

        feedbacks.put(feedback.getId(), feedback);
    }

    @Override
    public Optional<Feedback> findById(UUID id) {
        if (id == null) {
            return Optional.empty();
        }

        return Optional.ofNullable(feedbacks.get(id));
    }

    @Override
    public Optional<Feedback> findByCommentId(UUID commentId) {
        if (commentId == null) {
            return Optional.empty();
        }

        return feedbacks.values().stream()
                .filter(feedback -> feedback.findCommentById(commentId).isPresent())
                .findFirst();
    }

    @Override
    public List<Feedback> findAll() {
        return new ArrayList<>(feedbacks.values());
    }

    @Override
    public List<Feedback> findByCitizenId(UUID citizenId) {
        return feedbacks.values().stream()
                .filter(feedback -> feedback.getCitizenId().equals(citizenId))
                .toList();
    }
}