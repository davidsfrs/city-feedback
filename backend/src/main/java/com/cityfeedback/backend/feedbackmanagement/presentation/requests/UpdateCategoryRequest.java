package com.cityfeedback.backend.feedbackmanagement.presentation.requests;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateCategoryRequest(
        @Pattern(regexp = "(?s)\\s*\\S.*", message = "Name must not be blank")
        @Size(max = 100, message = "Name must not exceed 100 characters")
        String name,

        @Pattern(regexp = "(?s)\\s*\\S.*", message = "Description must not be blank")
        @Size(max = 500, message = "Description must not exceed 500 characters")
        String description,

        Boolean active
) {
}