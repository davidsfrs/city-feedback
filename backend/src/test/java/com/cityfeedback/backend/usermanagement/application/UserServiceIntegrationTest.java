package com.cityfeedback.backend.usermanagement.application;

import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.ports.PasswordHasher;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import com.cityfeedback.backend.common.security.UserRole;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class UserServiceIntegrationTest {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordHasher passwordHasher;

    @Test
    void shouldRegisterUserWithBCryptHashedPassword() {
        String rawPassword = "SecurePassword123!";
        String email = "integration-" + UUID.randomUUID() + "@example.com";

        RegisterUserCommand command = new RegisterUserCommand(
                "Max",
                "Mustermann",
                email,
                rawPassword
        );

        User registeredUser = userService.registerCitizen(command);

        User savedUser = userRepository
                .findByEmail(new EmailAddress(email))
                .orElseThrow();

        assertNotNull(registeredUser);
        assertEquals(UserRole.CITIZEN, savedUser.getRole());
        assertNotEquals(rawPassword, savedUser.getPasswordHash());

        assertTrue(passwordHasher.matches(
                rawPassword,
                savedUser.getPasswordHash()
        ));
    }
}
