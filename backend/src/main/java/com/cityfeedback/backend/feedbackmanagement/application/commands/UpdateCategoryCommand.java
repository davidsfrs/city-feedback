package com.cityfeedback.backend.feedbackmanagement.application.commands;

import java.util.UUID;

public record UpdateCategoryCommand(UUID categoryId, String name, String description, Boolean active) {}
