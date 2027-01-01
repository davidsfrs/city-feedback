package com.cityfeedback.backend.usermanagement.application.commands;

import com.cityfeedback.backend.common.security.UserRole;
import java.util.UUID;

public record ChangeUserRoleCommand(UUID userId, UserRole newRole) {}
