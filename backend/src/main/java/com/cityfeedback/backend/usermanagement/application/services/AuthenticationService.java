package com.cityfeedback.backend.usermanagement.application.services;

import com.cityfeedback.backend.usermanagement.application.ports.TokenGenerator;
import com.cityfeedback.backend.usermanagement.domain.model.User;

import java.util.Objects;

public class AuthenticationService {

    private final UserService userService;
    private final TokenGenerator tokenGenerator;

    public AuthenticationService(
            UserService userService,
            TokenGenerator tokenGenerator
    ) {
        this.userService = Objects.requireNonNull(userService);
        this.tokenGenerator = Objects.requireNonNull(tokenGenerator);
    }

    public AuthenticationResult registerCitizen(
            String firstName,
            String lastName,
            String email,
            String password
    ) {
        User user = userService.registerCitizen(
                firstName, lastName, email, password
        );

        return generateAuthenticationResult(user);
    }

    public AuthenticationResult login(String email, String password) {
        User user = userService.login(email, password);

        return generateAuthenticationResult(user);
    }

    private AuthenticationResult generateAuthenticationResult(User user) {
        String token = tokenGenerator.generateToken(
                user.getEmail().value(),
                user.getRole()
        );

        return new AuthenticationResult(user, token);
    }
}