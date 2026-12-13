package com.cityfeedback.backend.feedbackmanagement.application;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.feedbackmanagement.application.commands.ChangeFeedbackStatusCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.SubmitFeedbackCommand;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.services.FeedbackService;
import com.cityfeedback.backend.feedbackmanagement.domain.events.FeedbackStatusChangedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.FeedbackSubmittedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InactiveCategoryException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InvalidFeedbackStatusTransitionException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

class FeedbackServiceTest {

    private InMemoryFeedbackRepository feedbackRepository;
    private InMemoryFeedbackCategoryRepository categoryRepository;
    private FeedbackService feedbackService;
    private DomainEventPublisher domainEventPublisher;

    @BeforeEach
    void setUp() {
        feedbackRepository = new InMemoryFeedbackRepository();
        categoryRepository = new InMemoryFeedbackCategoryRepository();
        domainEventPublisher = mock(DomainEventPublisher.class);

        feedbackService = new FeedbackService(
                feedbackRepository,
                categoryRepository,
                domainEventPublisher
        );
    }

    @Test
    void shouldSubmitFeedbackUsingCommand() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        SubmitFeedbackCommand command = new SubmitFeedbackCommand(
                "Schlagloch",
                "Großes Schlagloch auf der Hauptstraße",
                citizenId,
                category.getCategoryId()
        );

        Feedback result = feedbackService.submitFeedback(command);

        assertNotNull(result);
        assertEquals("Schlagloch", result.getTitle());
        assertEquals(citizenId, result.getCitizenId());
        assertEquals(category.getCategoryId(), result.getCategoryId());
        assertEquals(FeedbackStatus.SUBMITTED, result.getStatus());

        assertTrue(feedbackRepository.findById(result.getId()).isPresent());
    }

    @Test
    void shouldSubmitFeedbackWhenCategoryExistsAndIsActive() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        SubmitFeedbackCommand command = new SubmitFeedbackCommand(
                "Schlagloch",
                "Großes Schlagloch auf der Hauptstraße",
                citizenId,
                category.getCategoryId()
        );

        Feedback result = feedbackService.submitFeedback(command);

        assertNotNull(result);
        assertEquals("Schlagloch", result.getTitle());
        assertEquals(citizenId, result.getCitizenId());
        assertEquals(category.getCategoryId(), result.getCategoryId());
        assertEquals(FeedbackStatus.SUBMITTED, result.getStatus());

        assertTrue(feedbackRepository.findById(result.getId()).isPresent());
    }

    @Test
    void shouldThrowExceptionWhenCategoryDoesNotExist() {
        UUID citizenId = UUID.randomUUID();
        UUID categoryId = UUID.randomUUID();

        SubmitFeedbackCommand command = new SubmitFeedbackCommand(
                "Schlagloch",
                "Großes Schlagloch auf der Hauptstraße",
                citizenId,
                categoryId
        );

        assertThrows(CategoryNotFoundException.class, () ->
                feedbackService.submitFeedback(command)
        );
    }

    @Test
    void shouldThrowExceptionWhenCategoryIsInactive() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        category.deactivate();
        categoryRepository.save(category);

        SubmitFeedbackCommand command = new SubmitFeedbackCommand(
                "Schlagloch",
                "Großes Schlagloch auf der Hauptstraße",
                citizenId,
                category.getCategoryId()
        );

        assertThrows(InactiveCategoryException.class, () ->
                feedbackService.submitFeedback(command)
        );
    }

    @Test
    void shouldThrowExceptionWhenFeedbackDoesNotExist() {
        UUID feedbackId = UUID.randomUUID();
        UUID citizenId = UUID.randomUUID();

        assertThrows(FeedbackNotFoundException.class, () ->
                feedbackService.getFeedbackById(feedbackId, citizenId)
        );
    }

    @Test
    void shouldReturnFeedbackWhenItExists() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        Feedback savedFeedback = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Großes Schlagloch auf der Hauptstraße",
                        citizenId,
                        category.getCategoryId()
                )
        );

        Feedback result = feedbackService.getFeedbackById(
                savedFeedback.getId(),
                citizenId
        );

        assertEquals(savedFeedback, result);
    }

    @Test
    void shouldReturnFeedbacksOfSpecificCitizen() {
        UUID citizenId = UUID.randomUUID();
        UUID anotherCitizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Schlagloch auf der Hauptstraße",
                        citizenId,
                        category.getCategoryId()
                )
        );

        feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Defekte Laterne",
                        "Laterne leuchtet nicht",
                        citizenId,
                        category.getCategoryId()
                )
        );

        feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Müll",
                        "Müll neben dem Gehweg",
                        anotherCitizenId,
                        category.getCategoryId()
                )
        );

        var result = feedbackService.getFeedbacksByCitizen(citizenId);

        assertEquals(2, result.size());
        assertTrue(result.stream()
                .allMatch(feedback -> feedback.getCitizenId().equals(citizenId)));
    }

    @Test
    void shouldReturnAllFeedbacks() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Schlagloch auf der Hauptstraße",
                        citizenId,
                        category.getCategoryId()
                )
        );

        feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Defekte Laterne",
                        "Laterne leuchtet nicht",
                        citizenId,
                        category.getCategoryId()
                )
        );

        var result = feedbackService.getAllFeedbacks();

        assertEquals(2, result.size());
    }

    @Test
    void shouldChangeFeedbackStatusWhenTransitionIsValid() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        Feedback feedback = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Großes Schlagloch auf der Hauptstraße",
                        citizenId,
                        category.getCategoryId()
                )
        );

        feedbackService.changeFeedbackStatus(
                new ChangeFeedbackStatusCommand(
                        feedback.getId(),
                        FeedbackStatus.UNDER_REVIEW
                )
        );

        assertEquals(FeedbackStatus.UNDER_REVIEW, feedback.getStatus());
    }

    @Test
    void shouldThrowExceptionWhenChangingStatusOfNonexistentFeedback() {
        UUID feedbackId = UUID.randomUUID();

        assertThrows(FeedbackNotFoundException.class, () ->
                feedbackService.changeFeedbackStatus(
                        new ChangeFeedbackStatusCommand(
                                feedbackId,
                                FeedbackStatus.UNDER_REVIEW
                        )
                )
        );
    }

    @Test
    void shouldThrowExceptionWhenStatusTransitionIsInvalid() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        Feedback feedback = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Großes Schlagloch auf der Hauptstraße",
                        citizenId,
                        category.getCategoryId()
                )
        );

        assertThrows(InvalidFeedbackStatusTransitionException.class, () ->
                feedbackService.changeFeedbackStatus(
                        new ChangeFeedbackStatusCommand(
                                feedback.getId(),
                                FeedbackStatus.RESOLVED
                        )
                )
        );

        assertEquals(FeedbackStatus.SUBMITTED, feedback.getStatus());
    }

    @Test
    void shouldThrowExceptionWhenCitizenTriesToAccessAnotherCitizensFeedback() {
        UUID ownerId = UUID.randomUUID();
        UUID anotherCitizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        Feedback feedback = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Großes Schlagloch",
                        ownerId,
                        category.getCategoryId()
                )
        );

        assertThrows(AccessDeniedException.class, () ->
                feedbackService.getFeedbackById(
                        feedback.getId(),
                        anotherCitizenId
                )
        );
    }

    @Test
    void shouldReturnFeedbackByIdWithoutOwnershipCheck() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        Feedback savedFeedback = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Großes Schlagloch",
                        citizenId,
                        category.getCategoryId()
                )
        );

        Feedback result = feedbackService.getFeedbackById(savedFeedback.getId());

        assertEquals(savedFeedback, result);
    }

    @Test
    void shouldThrowExceptionWhenAdminSearchesForNonexistentFeedback() {
        UUID feedbackId = UUID.randomUUID();

        assertThrows(FeedbackNotFoundException.class, () ->
                feedbackService.getFeedbackById(feedbackId)
        );
    }

    @Test
    void shouldPublishFeedbackSubmittedEventAfterSaving() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        Feedback result = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Großes Schlagloch auf der Hauptstraße",
                        citizenId,
                        category.getCategoryId()
                )
        );

        assertTrue(feedbackRepository.findById(result.getId()).isPresent());

        verify(domainEventPublisher).publishAll(
                argThat(events ->
                        events.size() == 1
                                && events.get(0) instanceof FeedbackSubmittedEvent
                )
        );
    }

    @Test
    void shouldPublishFeedbackStatusChangedEventAfterSaving() {
        UUID citizenId = UUID.randomUUID();

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        Feedback feedback = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        "Schlagloch",
                        "Großes Schlagloch auf der Hauptstraße",
                        citizenId,
                        category.getCategoryId()
                )
        );

        reset(domainEventPublisher);

        feedbackService.changeFeedbackStatus(
                new ChangeFeedbackStatusCommand(
                        feedback.getId(),
                        FeedbackStatus.UNDER_REVIEW
                )
        );

        assertEquals(
                FeedbackStatus.UNDER_REVIEW,
                feedbackRepository.findById(feedback.getId())
                        .orElseThrow()
                        .getStatus()
        );

        verify(domainEventPublisher).publishAll(
                argThat(events ->
                        events.size() == 1
                                && events.get(0) instanceof FeedbackStatusChangedEvent
                )
        );
    }

    @Test
    void shouldNotPublishEventWhenSavingFeedbackFails() {
        FeedbackRepository failingRepository = mock(FeedbackRepository.class);

        doThrow(new RuntimeException("Database error"))
                .when(failingRepository)
                .save(any(Feedback.class));

        FeedbackService service = new FeedbackService(
                failingRepository,
                categoryRepository,
                domainEventPublisher
        );

        FeedbackCategory category = new FeedbackCategory(
                "Straßen",
                "Probleme mit Straßen und Gehwegen"
        );
        categoryRepository.save(category);

        assertThrows(RuntimeException.class, () ->
                service.submitFeedback(
                        new SubmitFeedbackCommand(
                                "Schlagloch",
                                "Großes Schlagloch auf der Hauptstraße",
                                UUID.randomUUID(),
                                category.getCategoryId()
                        )
                )
        );

        verifyNoInteractions(domainEventPublisher);
    }
}
