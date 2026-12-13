package com.cityfeedback.backend.feedbackmanagement.presentation.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record SubmitFeedbackRequest(
        @NotBlank
        @Size(max = 150, message = "Title must not exceed 150 characters")
        String title,

        @NotBlank
        @Size(max = 5000, message = "Description must not exceed 5000 characters")
        String description,

        @NotNull
        UUID categoryId
) {}