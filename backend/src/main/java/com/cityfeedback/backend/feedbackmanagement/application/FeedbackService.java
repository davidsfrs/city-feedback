package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.feedbackmanagement.application.exception.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.InactiveCategoryException;
import com.cityfeedback.backend.feedbackmanagement.domain.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final FeedbackCategoryRepository categoryRepository;

    public FeedbackService(
            FeedbackRepository feedbackRepository,
            FeedbackCategoryRepository categoryRepository
    ) {
        this.feedbackRepository = feedbackRepository;
        this.categoryRepository = categoryRepository;
    }

    public Feedback submitFeedback(
            String title,
            String description,
            UUID citizenId,
            UUID categoryId
    ) {
        FeedbackCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new CategoryNotFoundException(categoryId));

        if (!category.isActive()) {
            throw new InactiveCategoryException(categoryId);
        }

        Feedback feedback = new Feedback(
                title,
                description,
                citizenId,
                categoryId
        );

        feedbackRepository.save(feedback);
        return feedback;
    }

    public Feedback getFeedbackById(UUID feedbackId, UUID requestingCitizenId) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));

        if (!feedback.getCitizenId().equals(requestingCitizenId)) {
            throw new AccessDeniedException("You are not allowed to access this feedback");
        }

        return feedback;
    }

    /**
     * Retrieves feedback by ID without checking citizen ownership.
     * Intended for staff and admin access.
     */
    public Feedback getFeedbackById(UUID feedbackId) {
        return feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));
    }

    public List<Feedback> getFeedbacksByCitizen(UUID citizenId) {
        return feedbackRepository.findByCitizenId(citizenId);
    }

    public List<Feedback> getAllFeedbacks() {
        return feedbackRepository.findAll();
    }

    public void changeFeedbackStatus(UUID feedbackId, FeedbackStatus newStatus) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new FeedbackNotFoundException(feedbackId));

        feedback.changeStatus(newStatus);
        feedbackRepository.save(feedback);
    }
}