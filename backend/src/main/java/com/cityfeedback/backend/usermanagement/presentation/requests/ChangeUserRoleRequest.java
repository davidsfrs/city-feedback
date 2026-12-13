package com.cityfeedback.backend.usermanagement.presentation.requests;

import com.cityfeedback.backend.usermanagement.domain.model.UserRole;
import jakarta.validation.constraints.NotNull;

public record ChangeUserRoleRequest(
        @NotNull(message = "Role is required")
        UserRole role
) {}