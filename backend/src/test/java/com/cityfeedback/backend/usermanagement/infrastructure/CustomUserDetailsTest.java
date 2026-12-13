package com.cityfeedback.backend.usermanagement.infrastructure;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.infrastructure.security.CustomUserDetails;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CustomUserDetailsTest {

    private CustomUserDetails createUserDetails(
            List<SimpleGrantedAuthority> authorities
    ) {
        return new CustomUserDetails(
                UUID.randomUUID(),
                "test@example.com",
                "password",
                authorities,
                true
        );
    }

    @Test
    void shouldReturnCitizenRole() {
        CustomUserDetails userDetails = createUserDetails(
                List.of(new SimpleGrantedAuthority("ROLE_CITIZEN"))
        );

        assertEquals(UserRole.CITIZEN, userDetails.getUserRole());
    }

    @Test
    void shouldReturnStaffRole() {
        CustomUserDetails userDetails = createUserDetails(
                List.of(new SimpleGrantedAuthority("ROLE_STAFF"))
        );

        assertEquals(UserRole.STAFF, userDetails.getUserRole());
    }

    @Test
    void shouldReturnAdminRole() {
        CustomUserDetails userDetails = createUserDetails(
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );

        assertEquals(UserRole.ADMIN, userDetails.getUserRole());
    }

    @Test
    void shouldThrowAccessDeniedWhenNoRecognizedRoleExists() {
        CustomUserDetails userDetails = createUserDetails(
                List.of(new SimpleGrantedAuthority("ROLE_UNKNOWN"))
        );

        assertThrows(
                AccessDeniedException.class,
                userDetails::getUserRole
        );
    }

    @Test
    void shouldThrowAccessDeniedWhenNoAuthoritiesExist() {
        CustomUserDetails userDetails = createUserDetails(List.of());

        assertThrows(
                AccessDeniedException.class,
                userDetails::getUserRole
        );
    }

    @Test
    void shouldThrowAccessDeniedWhenMultipleRolesExist() {
        CustomUserDetails userDetails = createUserDetails(
                List.of(
                        new SimpleGrantedAuthority("ROLE_CITIZEN"),
                        new SimpleGrantedAuthority("ROLE_ADMIN")
                )
        );

        assertThrows(
                AccessDeniedException.class,
                userDetails::getUserRole
        );
    }
}

