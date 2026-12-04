package com.cityfeedback.backend.feedbackmanagement.application.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateCategoryRequest(
        @NotBlank String name,
        @NotBlank String description
) {}