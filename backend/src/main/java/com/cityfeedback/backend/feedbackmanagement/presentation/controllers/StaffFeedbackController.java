package com.cityfeedback.backend.feedbackmanagement.presentation.controllers;

import com.cityfeedback.backend.feedbackmanagement.application.commands.ChangeFeedbackStatusCommand;
import com.cityfeedback.backend.feedbackmanagement.application.services.FeedbackService;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.presentation.requests.ChangeFeedbackStatusRequest;
import com.cityfeedback.backend.feedbackmanagement.presentation.responses.FeedbackResponse;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@Tag(
        name = "Feedback - Staff",
        description = "Endpoints for staff and administrators to manage feedback"
)
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/staff/feedbacks")
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
public class StaffFeedbackController {

    private final FeedbackService feedbackService;
    private final UserService userService;

    public StaffFeedbackController(
            FeedbackService feedbackService,
            UserService userService
    ) {
        this.feedbackService = feedbackService;
        this.userService = userService;
    }

    @Operation(
            summary = "Get all feedbacks",
            description = "Returns all feedback submissions for staff and administrators."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Feedbacks retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "User does not have staff or admin permissions")
    })
    @GetMapping
    public List<FeedbackResponse> getAllFeedbacks() {
        return feedbackService.getAllFeedbacks()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Operation(
            summary = "Get feedback by ID",
            description = "Returns a specific feedback submission by its ID for staff and administrators."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Feedback retrieved successfully"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "User does not have staff or admin permissions"),
            @ApiResponse(responseCode = "404", description = "Feedback not found")
    })
    @GetMapping("/{feedbackId}")
    public FeedbackResponse getFeedbackById(@PathVariable UUID feedbackId) {
        return toResponse(feedbackService.getFeedbackById(feedbackId));
    }

    @Operation(
            summary = "Change feedback status",
            description = "Updates the status of a feedback submission. Available to staff and administrators."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Feedback status updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid or missing status"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "User does not have staff or admin permissions"),
            @ApiResponse(responseCode = "404", description = "Feedback not found"),
            @ApiResponse(responseCode = "409", description = "Invalid feedback status transition")
    })
    @PatchMapping("/{feedbackId}/status")
    public FeedbackResponse changeFeedbackStatus(
            @PathVariable UUID feedbackId,
            @Valid @RequestBody ChangeFeedbackStatusRequest request
    ) {
        feedbackService.changeFeedbackStatus(
                new ChangeFeedbackStatusCommand(
                        feedbackId,
                        request.status()
                )
        );

        return toResponse(feedbackService.getFeedbackById(feedbackId));
    }

    private FeedbackResponse toResponse(Feedback feedback) {
        return FeedbackResponse.from(
                feedback,
                userService.findById(feedback.getCitizenId())
        );
    }
}