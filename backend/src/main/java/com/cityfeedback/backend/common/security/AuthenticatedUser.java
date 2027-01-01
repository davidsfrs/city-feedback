package com.cityfeedback.backend.common.security;

import java.util.UUID;

public interface AuthenticatedUser {

    UUID getUserId();

    UserRole getUserRole();
}
