package com.cityfeedback.backend.usermanagement.infrastructure.security;

import com.cityfeedback.backend.common.security.AuthenticatedUser;
import com.cityfeedback.backend.common.security.UserRole;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.Arrays;
import java.util.Collection;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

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
        Set<UserRole> roles = Arrays.stream(UserRole.values())
                .filter(role -> getAuthorities().stream()
                        .anyMatch(authority ->
                                authority.getAuthority().equals("ROLE_" + role.name())
                        ))
                .collect(Collectors.toSet());

        if (roles.size() != 1) {
            throw new AccessDeniedException(
                    "User must have exactly one recognized role"
            );
        }

        return roles.iterator().next();
    }
}
