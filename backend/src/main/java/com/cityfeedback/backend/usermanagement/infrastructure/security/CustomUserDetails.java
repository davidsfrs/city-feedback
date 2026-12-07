package com.cityfeedback.backend.usermanagement.infrastructure.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.Collection;
import java.util.UUID;

public class CustomUserDetails extends User {

    private final UUID userId;

    public CustomUserDetails(
            UUID userId,
            String username,
            String password,
            Collection<? extends GrantedAuthority> authorities,
            boolean enabled
    ) {
        super(username, password, enabled, true, true, true, authorities);
        this.userId = userId;
    }

    public UUID getUserId() {
        return userId;
    }
}