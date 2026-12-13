package com.cityfeedback.backend.usermanagement.application.ports;

import com.cityfeedback.backend.usermanagement.domain.model.UserRole;

public interface TokenGenerator {

    String generateToken(String email, UserRole role);
}