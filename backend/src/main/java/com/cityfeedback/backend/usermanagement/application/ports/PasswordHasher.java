package com.cityfeedback.backend.usermanagement.application.ports;

public interface PasswordHasher {

    String hash(String rawPassword);

    boolean matches(String rawPassword, String passwordHash);
}
