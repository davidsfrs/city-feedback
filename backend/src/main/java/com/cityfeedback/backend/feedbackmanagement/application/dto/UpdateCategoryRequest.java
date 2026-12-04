package com.cityfeedback.backend.feedbackmanagement.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateCategoryRequest(
        @NotBlank String name,
        @NotBlank String description,
        @NotNull Boolean active
) {}