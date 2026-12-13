package com.cityfeedback.backend.feedbackmanagement.presentation;

import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.DuplicateCategoryNameException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InactiveCategoryException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InvalidFeedbackStatusTransitionException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;

import com.cityfeedback.backend.feedbackmanagement.presentation.exceptionhandling.FeedbackManagementExceptionHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class FeedbackManagementExceptionHandlerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new TestController())
                .setControllerAdvice(new FeedbackManagementExceptionHandler())
                .build();
    }

    @Test
    void shouldReturn404WhenFeedbackIsNotFound() throws Exception {
        mockMvc.perform(get("/test/feedback-not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Feedback not found: " + UUID.fromString("00000000-0000-0000-0000-000000000001")));
    }

    @Test
    void shouldReturn404WhenCategoryIsNotFound() throws Exception {
        mockMvc.perform(get("/test/category-not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Category not found: " + UUID.fromString("00000000-0000-0000-0000-000000000001")));
    }

    @Test
    void shouldReturn404WhenCommentIsNotFound() throws Exception {
        mockMvc.perform(get("/test/comment-not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Comment not found: " + UUID.fromString("00000000-0000-0000-0000-000000000001")));
    }

    @Test
    void shouldReturn409WhenCategoryIsInactive() throws Exception {
        mockMvc.perform(get("/test/inactive-category"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Category is inactive: " + UUID.fromString("00000000-0000-0000-0000-000000000001")));
    }

    @Test
    void shouldReturn409WhenFeedbackStatusTransitionIsInvalid() throws Exception {
        mockMvc.perform(get("/test/invalid-status-transition"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message")
                        .value("Invalid status transition from SUBMITTED to RESOLVED"));
    }

    @Test
    void shouldReturn409WhenCategoryNameAlreadyExists() throws Exception {
        mockMvc.perform(get("/test/duplicate-category"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message")
                        .value("A category with the name 'Traffic' already exists."));
    }

    @RestController
    static class TestController {

        private static final UUID ID =
                UUID.fromString("00000000-0000-0000-0000-000000000001");

        @GetMapping("/test/feedback-not-found")
        void feedbackNotFound() {
            throw new FeedbackNotFoundException(ID);
        }

        @GetMapping("/test/category-not-found")
        void categoryNotFound() {
            throw new CategoryNotFoundException(ID);
        }

        @GetMapping("/test/comment-not-found")
        void commentNotFound() {
            throw new CommentNotFoundException(ID);
        }

        @GetMapping("/test/inactive-category")
        void inactiveCategory() {
            throw new InactiveCategoryException(ID);
        }

        @GetMapping("/test/invalid-status-transition")
        void invalidStatusTransition() {
            throw new InvalidFeedbackStatusTransitionException(
                    FeedbackStatus.SUBMITTED,
                    FeedbackStatus.RESOLVED
            );
        }

        @GetMapping("/test/duplicate-category")
        void duplicateCategory() {
            throw new DuplicateCategoryNameException("Traffic");
        }
    }
}

