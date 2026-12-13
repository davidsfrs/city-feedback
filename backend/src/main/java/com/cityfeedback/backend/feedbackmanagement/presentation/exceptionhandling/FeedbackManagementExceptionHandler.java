package com.cityfeedback.backend.feedbackmanagement.presentation.exceptionhandling;

import com.cityfeedback.backend.common.presentation.errors.ErrorResponse;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CommentNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.FeedbackNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.DuplicateCategoryNameException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InactiveCategoryException;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InvalidFeedbackStatusTransitionException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class FeedbackManagementExceptionHandler {

    @ExceptionHandler(FeedbackNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleFeedbackNotFound(
            FeedbackNotFoundException exception) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(CategoryNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleCategoryNotFound(
            CategoryNotFoundException exception) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(CommentNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleCommentNotFound(
            CommentNotFoundException exception) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(InactiveCategoryException.class)
    public ResponseEntity<ErrorResponse> handleInactiveCategory(
            InactiveCategoryException exception) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(InvalidFeedbackStatusTransitionException.class)
    public ResponseEntity<ErrorResponse> handleInvalidFeedbackStatusTransition(
            InvalidFeedbackStatusTransitionException exception) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(new ErrorResponse(exception.getMessage()));
    }

    @ExceptionHandler(DuplicateCategoryNameException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateCategoryName(
            DuplicateCategoryNameException exception) {
        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(new ErrorResponse(exception.getMessage()));
    }
}