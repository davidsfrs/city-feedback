package com.cityfeedback.backend.feedbackmanagement.presentation.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCategoryRequest(
        @NotBlank
        @Size(max = 100, message = "Name must not exceed 100 characters")
        String name,

        @NotBlank
        @Size(max = 500, message = "Description must not exceed 500 characters")
        String description
) {}