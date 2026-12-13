package com.cityfeedback.backend.usermanagement.presentation.controllers;

import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.services.AuthenticationService;
import com.cityfeedback.backend.usermanagement.presentation.requests.LoginRequest;
import com.cityfeedback.backend.usermanagement.presentation.requests.RegisterRequest;
import com.cityfeedback.backend.usermanagement.presentation.responses.AuthResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@Tag(
        name = "Authentication",
        description = "User registration and authentication"
)
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationService authenticationService;

    public AuthController(AuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    @Operation(
            summary = "Register a new citizen",
            description = "Creates a new citizen account and returns an authentication token."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "User successfully registered"),
            @ApiResponse(responseCode = "409", description = "Email already registered"),
            @ApiResponse(responseCode = "400", description = "Invalid request")
    })
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        RegisterUserCommand command = new RegisterUserCommand(
                request.firstName(),
                request.lastName(),
                request.email(),
                request.password()
        );

        var result = authenticationService.registerCitizen(command);
        var user = result.user();

        return new AuthResponse(
                result.token(),
                "Bearer",
                user.getId(),
                user.getEmail().value(),
                user.getRole().name()
        );
    }

    @Operation(
            summary = "Login",
            description = "Authenticates a user with email and password and returns a JWT."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Login successful"),
            @ApiResponse(responseCode = "401", description = "Invalid credentials"),
            @ApiResponse(responseCode = "400", description = "Invalid request")
    })
    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        var result = authenticationService.login(
                request.email(),
                request.password()
        );

        var user = result.user();

        return new AuthResponse(
                result.token(),
                "Bearer",
                user.getId(),
                user.getEmail().value(),
                user.getRole().name()
        );
    }
}
