package com.cityfeedback.backend.usermanagement.application.ports;

import com.cityfeedback.backend.common.security.UserRole;

public interface TokenGenerator {

    String generateToken(String email, UserRole role);
}
