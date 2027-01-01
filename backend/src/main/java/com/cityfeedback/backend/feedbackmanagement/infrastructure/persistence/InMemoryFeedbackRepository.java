package com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import java.util.*;
import org.springframework.stereotype.Repository;

@Repository
public class InMemoryFeedbackRepository implements FeedbackRepository {

    private final Map<UUID, Feedback> feedbacks = new HashMap<>();

    @Override
    public synchronized void save(Feedback feedback) {
        if (feedback == null) {
            throw new IllegalArgumentException("Feedback must not be null");
        }

        feedbacks.put(feedback.getId(), feedback);
    }

    @Override
    public synchronized Optional<Feedback> findById(UUID id) {
        if (id == null) {
            return Optional.empty();
        }

        return Optional.ofNullable(feedbacks.get(id));
    }

    @Override
    public synchronized Optional<Feedback> findByCommentId(UUID commentId) {
        if (commentId == null) {
            return Optional.empty();
        }

        return feedbacks.values().stream()
                .filter(feedback -> feedback.findCommentById(commentId).isPresent())
                .findFirst();
    }

    @Override
    public synchronized List<Feedback> findAll() {
        return new ArrayList<>(feedbacks.values());
    }

    @Override
    public synchronized List<Feedback> findByCitizenId(UUID citizenId) {
        return feedbacks.values().stream()
                .filter(feedback -> feedback.getCitizenId().equals(citizenId))
                .toList();
    }
}
