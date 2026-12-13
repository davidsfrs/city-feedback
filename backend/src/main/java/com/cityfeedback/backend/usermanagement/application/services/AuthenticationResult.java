package com.cityfeedback.backend.usermanagement.application.services;

import com.cityfeedback.backend.usermanagement.domain.model.User;

public record AuthenticationResult(
        User user,
        String token
) {}