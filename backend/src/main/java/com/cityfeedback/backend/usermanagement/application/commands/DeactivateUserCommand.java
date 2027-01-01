package com.cityfeedback.backend.usermanagement.application.commands;

import java.util.UUID;

public record DeactivateUserCommand(UUID userId, UUID actingUserId) {}
