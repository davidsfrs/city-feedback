package com.cityfeedback.backend.usermanagement.presentation.responses;

import java.util.UUID;

public record AuthResponse(
        String token,
        String tokenType,
        UUID userId,
        String email,
        String role
) {}
