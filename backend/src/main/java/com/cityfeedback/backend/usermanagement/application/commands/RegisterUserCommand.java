package com.cityfeedback.backend.usermanagement.application.commands;

public record RegisterUserCommand(
        String firstName,
        String lastName,
        String email,
        String password
) {
}
