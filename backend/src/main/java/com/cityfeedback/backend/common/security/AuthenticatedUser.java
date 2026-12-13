package com.cityfeedback.backend.common.security;

import com.cityfeedback.backend.usermanagement.domain.model.UserRole;

import java.util.UUID;

public interface AuthenticatedUser {

    UUID getUserId();

    UserRole getUserRole();
}