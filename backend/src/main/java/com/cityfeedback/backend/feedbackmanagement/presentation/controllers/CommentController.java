package com.cityfeedback.backend.feedbackmanagement.presentation.controllers;

import com.cityfeedback.backend.feedbackmanagement.application.services.CommentService;
import com.cityfeedback.backend.feedbackmanagement.presentation.responses.CommentResponse;
import com.cityfeedback.backend.feedbackmanagement.presentation.requests.CreateCommentRequest;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.usermanagement.infrastructure.security.CustomUserDetails;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@Tag(
        name = "Comments",
        description = "Endpoints for creating and retrieving feedback comments"
)
@SecurityRequirement(name = "bearerAuth")
@RestController
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @Operation(
            summary = "Create a comment",
            description = "Creates a comment for a feedback submission"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Comment successfully created"),
            @ApiResponse(responseCode = "400", description = "Invalid comment content"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Feedback not found")
    })
    @PostMapping("/api/feedbacks/{feedbackId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('CITIZEN', 'STAFF', 'ADMIN')")
    public CommentResponse createComment(
            @PathVariable UUID feedbackId,
            @Valid @RequestBody CreateCommentRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Comment comment = commentService.createCommentAsAuthor(
                feedbackId,
                userDetails.getUserId(),
                userDetails.getUserId(),
                userDetails.getUserRole(),
                request.content()
        );

        return CommentResponse.from(comment);
    }

    @Operation(
            summary = "Get comments by feedback ID",
            description = "Returns all comments belonging to a feedback submission"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Comments successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Feedback not found")
    })
    @GetMapping("/api/feedbacks/{feedbackId}/comments")
    @PreAuthorize("hasAnyRole('CITIZEN', 'STAFF', 'ADMIN')")
    public List<CommentResponse> getCommentsByFeedbackId(
            @PathVariable UUID feedbackId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return commentService.getCommentsByFeedbackId(
                        feedbackId,
                        userDetails.getUserId(),
                        userDetails.getUserRole()
                )
                .stream()
                .map(CommentResponse::from)
                .toList();
    }

    @Operation(
            summary = "Get comment by ID",
            description = "Returns a specific comment if the user is authorized to access it"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Comment successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "Access denied"),
            @ApiResponse(responseCode = "404", description = "Comment not found")
    })
    @GetMapping("/api/comments/{commentId}")
    @PreAuthorize("hasAnyRole('CITIZEN', 'STAFF', 'ADMIN')")
    public CommentResponse getCommentById(
            @PathVariable UUID commentId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Comment comment = commentService.getCommentById(
                commentId,
                userDetails.getUserId(),
                userDetails.getUserRole()
        );

        return CommentResponse.from(comment);
    }
}
