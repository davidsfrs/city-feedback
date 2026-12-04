package com.cityfeedback.backend.feedbackmanagement.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record SubmitFeedbackRequest(
        @NotBlank String title,
        @NotBlank String description,
        @NotNull UUID categoryId
) {}