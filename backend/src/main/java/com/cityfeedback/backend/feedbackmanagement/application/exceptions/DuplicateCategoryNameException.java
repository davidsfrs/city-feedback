package com.cityfeedback.backend.feedbackmanagement.application.exceptions;

public class DuplicateCategoryNameException extends RuntimeException {

    public DuplicateCategoryNameException(String name) {
        super("A category with the name '" + name + "' already exists.");
    }
}
