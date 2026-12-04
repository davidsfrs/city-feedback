package com.cityfeedback.backend.common;

import com.cityfeedback.backend.feedbackmanagement.application.exception.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.InactiveCategoryException;
import com.cityfeedback.backend.feedbackmanagement.application.exception.InvalidFeedbackStatusTransitionException;
import com.cityfeedback.backend.usermanagement.application.exception.EmailAlreadyRegisteredException;
import com.cityfeedback.backend.usermanagement.application.exception.InvalidCredentialsException;
import com.cityfeedback.backend.usermanagement.application.exception.UserNotFoundException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<Void> handleInvalidCredentials(
            InvalidCredentialsException exception) {

        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .build();
    }

    @ExceptionHandler(EmailAlreadyRegisteredException.class)
    public ResponseEntity<Void> handleDuplicateEmail(
            EmailAlreadyRegisteredException exception) {

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .build();
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<Void> handleUserNotFound(
            UserNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    @ExceptionHandler(FeedbackNotFoundException.class)
    public ResponseEntity<Void> handleFeedbackNotFound(
            FeedbackNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    @ExceptionHandler(CategoryNotFoundException.class)
    public ResponseEntity<Void> handleCategoryNotFound(
            CategoryNotFoundException exception
    ) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    @ExceptionHandler(InactiveCategoryException.class)
    public ResponseEntity<Void> handleInactiveCategory(
            InactiveCategoryException exception
    ) {
        return ResponseEntity.status(HttpStatus.CONFLICT).build();
    }

    @ExceptionHandler(InvalidFeedbackStatusTransitionException.class)
    public ResponseEntity<Void> handleInvalidFeedbackStatusTransition(
            InvalidFeedbackStatusTransitionException exception
    ) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .build();
    }
}