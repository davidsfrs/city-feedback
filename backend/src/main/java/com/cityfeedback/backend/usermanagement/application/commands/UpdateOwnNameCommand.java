package com.cityfeedback.backend.usermanagement.application.commands;

import java.util.UUID;

public record UpdateOwnNameCommand(UUID userId, String firstName, String lastName) {}
