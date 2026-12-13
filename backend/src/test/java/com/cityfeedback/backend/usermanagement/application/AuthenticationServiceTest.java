package com.cityfeedback.backend.usermanagement.application;

import com.cityfeedback.backend.usermanagement.application.ports.TokenGenerator;
import com.cityfeedback.backend.usermanagement.application.services.AuthenticationService;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.model.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthenticationServiceTest {

    private UserService userService;
    private TokenGenerator tokenGenerator;
    private AuthenticationService authenticationService;

    @BeforeEach
    void setUp() {
        userService = mock(UserService.class);
        tokenGenerator = mock(TokenGenerator.class);

        authenticationService = new AuthenticationService(
                userService,
                tokenGenerator
        );
    }

    @Test
    void registerCitizen_shouldRegisterUserAndGenerateToken() {
        User user = mock(User.class);
        when(userService.registerCitizen(
                "Max", "Mustermann", "max@example.com", "password123"
        )).thenReturn(user);

        when(user.getEmail()).thenReturn(
                new com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress(
                        "max@example.com"
                )
        );
        when(user.getRole()).thenReturn(UserRole.CITIZEN);
        when(tokenGenerator.generateToken("max@example.com", UserRole.CITIZEN))
                .thenReturn("jwt-token");

        var result = authenticationService.registerCitizen(
                "Max", "Mustermann", "max@example.com", "password123"
        );

        assertEquals(user, result.user());
        assertEquals("jwt-token", result.token());

        verify(userService).registerCitizen(
                "Max", "Mustermann", "max@example.com", "password123"
        );
        verify(tokenGenerator).generateToken("max@example.com", UserRole.CITIZEN);
    }

    @Test
    void login_shouldAuthenticateUserAndGenerateToken() {
        User user = mock(User.class);
        when(userService.login("max@example.com", "password123"))
                .thenReturn(user);

        when(user.getEmail()).thenReturn(
                new com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress(
                        "max@example.com"
                )
        );
        when(user.getRole()).thenReturn(UserRole.CITIZEN);
        when(tokenGenerator.generateToken("max@example.com", UserRole.CITIZEN))
                .thenReturn("jwt-token");

        var result = authenticationService.login("max@example.com", "password123");

        assertEquals(user, result.user());
        assertEquals("jwt-token", result.token());

        verify(userService).login("max@example.com", "password123");
        verify(tokenGenerator).generateToken("max@example.com", UserRole.CITIZEN);
    }
}
