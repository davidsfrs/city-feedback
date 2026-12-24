package com.cityfeedback.backend.feedbackmanagement.presentation.controllers;

import com.cityfeedback.backend.common.security.AuthenticatedUser;
import com.cityfeedback.backend.feedbackmanagement.application.commands.CreateCommentCommand;
import com.cityfeedback.backend.feedbackmanagement.application.services.CommentService;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.feedbackmanagement.presentation.requests.CreateCommentRequest;
import com.cityfeedback.backend.feedbackmanagement.presentation.responses.CommentResponse;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.model.User;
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
        name = "Feedback Comments",
        description = "Endpoints for creating and retrieving feedback comments"
)
@SecurityRequirement(name = "bearerAuth")
@RestController
public class CommentController {

    private final CommentService commentService;
    private final UserService userService;

    public CommentController(
            CommentService commentService,
            UserService userService
    ) {
        this.commentService = commentService;
        this.userService = userService;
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
            @AuthenticationPrincipal AuthenticatedUser userDetails
    ) {
        CreateCommentCommand command = new CreateCommentCommand(
                feedbackId,
                userDetails.getUserId(),
                userDetails.getUserId(),
                userDetails.getUserRole(),
                request.content()
        );

        Comment comment = commentService.createCommentAsAuthor(command);

        return toResponse(comment);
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
            @AuthenticationPrincipal AuthenticatedUser userDetails
    ) {
        return commentService.getCommentsByFeedbackId(
                        feedbackId,
                        userDetails.getUserId(),
                        userDetails.getUserRole()
                )
                .stream()
                .map(this::toResponse)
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
            @AuthenticationPrincipal AuthenticatedUser userDetails
    ) {
        Comment comment = commentService.getCommentById(
                commentId,
                userDetails.getUserId(),
                userDetails.getUserRole()
        );

        return toResponse(comment);
    }

    private CommentResponse toResponse(Comment comment) {
        User author = userService.findById(comment.getAuthorId());

        return CommentResponse.from(comment, author);
    }
}