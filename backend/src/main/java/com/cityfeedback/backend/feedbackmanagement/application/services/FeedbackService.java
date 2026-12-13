package com.cityfeedback.backend.feedbackmanagement.application.services;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.InactiveCategoryException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final FeedbackCategoryRepository categoryRepository;
    private final DomainEventPublisher domainEventPublisher;

    public FeedbackService(
            FeedbackRepository feedbackRepository,
            FeedbackCategoryRepository categoryRepository,
            DomainEventPublisher domainEventPublisher
    ) {
        this.feedbackRepository = feedbackRepository;
        this.categoryRepository = categoryRepository;
        this.domainEventPublisher = domainEventPublisher;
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
        domainEventPublisher.publishAll(feedback.pullDomainEvents());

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
        domainEventPublisher.publishAll(feedback.pullDomainEvents());
    }
}