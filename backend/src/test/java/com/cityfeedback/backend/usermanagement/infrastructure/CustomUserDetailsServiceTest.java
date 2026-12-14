package com.cityfeedback.backend.usermanagement.infrastructure;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import com.cityfeedback.backend.usermanagement.infrastructure.persistence.InMemoryUserRepository;
import com.cityfeedback.backend.usermanagement.infrastructure.security.CustomUserDetailsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class CustomUserDetailsServiceTest {

    private UserRepository userRepository;
    private CustomUserDetailsService userDetailsService;

    @BeforeEach
    void setUp() {
        userRepository = new InMemoryUserRepository();
        userDetailsService = new CustomUserDetailsService(userRepository);
    }

    private User createUser(String email) {
        return new User(
                UUID.randomUUID(),
                "Max",
                "Mustermann",
                new EmailAddress(email),
                "hashed-password",
                UserRole.CITIZEN
        );
    }

    @Test
    void shouldLoadUserByEmail() {
        User user = createUser("max@example.com");
        userRepository.save(user);

        UserDetails userDetails =
                userDetailsService.loadUserByUsername("max@example.com");

        assertEquals("max@example.com", userDetails.getUsername());
        assertEquals("hashed-password", userDetails.getPassword());
        assertTrue(userDetails.isEnabled());
        assertTrue(userDetails.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_CITIZEN")));
    }

    @Test
    void shouldThrowExceptionWhenUserDoesNotExist() {
        assertThrows(
                UsernameNotFoundException.class,
                () -> userDetailsService.loadUserByUsername(
                        "unknown@example.com"
                )
        );
    }

    @Test
    void shouldReturnDisabledUserWhenAccountIsInactive() {
        User user = createUser("inactive@example.com");
        user.deactivate();
        userRepository.save(user);

        UserDetails userDetails =
                userDetailsService.loadUserByUsername("inactive@example.com");

        assertFalse(userDetails.isEnabled());
    }
}