package com.cityfeedback.backend.usermanagement.presentation.requests;

import jakarta.validation.constraints.NotBlank;

public record UpdateOwnProfileRequest(
        @NotBlank(message = "First name is required")
        String firstName,

        @NotBlank(message = "Last name is required")
        String lastName
) {}