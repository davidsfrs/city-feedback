package com.cityfeedback.backend.usermanagement.presentation.exceptionhandling;

import com.cityfeedback.backend.common.presentation.errors.ErrorResponse;
import com.cityfeedback.backend.usermanagement.application.exceptions.InvalidCredentialsException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.EmailAlreadyRegisteredException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import com.cityfeedback.backend.usermanagement.domain.exceptions.SelfDeactivationException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.LastActiveAdminException;

@RestControllerAdvice
public class UserManagementExceptionHandler {

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleInvalidCredentials(
            InvalidCredentialsException exception) {
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(EmailAlreadyRegisteredException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateEmail(
            EmailAlreadyRegisteredException exception) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleUserNotFound(
            UserNotFoundException exception) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(SelfDeactivationException.class)
    public ResponseEntity<ErrorResponse> handleSelfDeactivation(
            SelfDeactivationException exception) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(LastActiveAdminException.class)
    public ResponseEntity<ErrorResponse> handleLastActiveAdmin(
            LastActiveAdminException exception) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(new ErrorResponse(exception.getMessage()));
    }
}
