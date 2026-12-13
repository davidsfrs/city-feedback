package com.cityfeedback.backend.usermanagement.infrastructure.security;

import com.cityfeedback.backend.common.security.AuthenticatedUser;
import com.cityfeedback.backend.usermanagement.domain.model.UserRole;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.Collection;
import java.util.EnumSet;
import java.util.Set;
import java.util.UUID;

public class CustomUserDetails extends User implements AuthenticatedUser {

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

    @Override
    public UUID getUserId() {
        return userId;
    }

    @Override
    public UserRole getUserRole() {
        Set<UserRole> roles = EnumSet.noneOf(UserRole.class);

        for (GrantedAuthority authority : getAuthorities()) {
            for (UserRole role : UserRole.values()) {
                if (authority.getAuthority().equals("ROLE_" + role.name())) {
                    roles.add(role);
                }
            }
        }

        if (roles.size() != 1) {
            throw new AccessDeniedException(
                    "User must have exactly one recognized role"
            );
        }

        return roles.iterator().next();
    }
}
