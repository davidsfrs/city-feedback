package com.cityfeedback.backend.feedbackmanagement.presentation.controllers;

import com.cityfeedback.backend.common.security.AuthenticatedUser;
import com.cityfeedback.backend.feedbackmanagement.application.commands.SubmitFeedbackCommand;
import com.cityfeedback.backend.feedbackmanagement.application.services.FeedbackService;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.presentation.requests.SubmitFeedbackRequest;
import com.cityfeedback.backend.feedbackmanagement.presentation.responses.FeedbackResponse;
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
        name = "Feedback - Citizen",
        description = "Endpoints for citizens to submit and manage their feedback"
)
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/feedbacks")
public class FeedbackController {

    private final FeedbackService feedbackService;
    private final UserService userService;

    public FeedbackController(
            FeedbackService feedbackService,
            UserService userService
    ) {
        this.feedbackService = feedbackService;
        this.userService = userService;
    }

    @Operation(
            summary = "Submit feedback",
            description = "Allows an authenticated citizen to submit new feedback"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Feedback successfully submitted"),
            @ApiResponse(responseCode = "400", description = "Invalid request data"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "404", description = "Category not found"),
            @ApiResponse(responseCode = "409", description = "Category is inactive"),
            @ApiResponse(responseCode = "403", description = "User does not have the required role")
    })
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CITIZEN')")
    public FeedbackResponse submitFeedback(
            @Valid @RequestBody SubmitFeedbackRequest request,
            @AuthenticationPrincipal AuthenticatedUser userDetails
    ) {
        Feedback feedback = feedbackService.submitFeedback(
                new SubmitFeedbackCommand(
                        request.title(),
                        request.description(),
                        userDetails.getUserId(),
                        request.categoryId()
                )
        );

        User citizen = userService.findById(userDetails.getUserId());

        return FeedbackResponse.from(feedback, citizen);
    }

    @Operation(
            summary = "Get own feedbacks",
            description = "Returns all feedback submitted by the authenticated citizen"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Feedbacks successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "User does not have the required role")
    })
    @GetMapping("/me")
    @PreAuthorize("hasRole('CITIZEN')")
    public List<FeedbackResponse> getMyFeedbacks(
            @AuthenticationPrincipal AuthenticatedUser userDetails
    ) {
        User citizen = userService.findById(userDetails.getUserId());

        return feedbackService.getFeedbacksByCitizen(userDetails.getUserId())
                .stream()
                .map(feedback -> FeedbackResponse.from(feedback, citizen))
                .toList();
    }

    @Operation(
            summary = "Get feedback by ID",
            description = "Returns a specific feedback if it belongs to the authenticated citizen"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Feedback successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "User is not authenticated"),
            @ApiResponse(responseCode = "403", description = "Access denied or insufficient permissions"),
            @ApiResponse(responseCode = "404", description = "Feedback not found")
    })
    @GetMapping("/{feedbackId}")
    @PreAuthorize("hasRole('CITIZEN')")
    public FeedbackResponse getMyFeedbackById(
            @PathVariable UUID feedbackId,
            @AuthenticationPrincipal AuthenticatedUser userDetails
    ) {
        Feedback feedback = feedbackService.getFeedbackById(
                feedbackId,
                userDetails.getUserId()
        );

        User citizen = userService.findById(userDetails.getUserId());

        return FeedbackResponse.from(feedback, citizen);
    }
}
