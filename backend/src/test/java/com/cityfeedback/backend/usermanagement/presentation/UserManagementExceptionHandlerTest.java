package com.cityfeedback.backend.usermanagement.presentation;

import com.cityfeedback.backend.usermanagement.application.exceptions.InvalidCredentialsException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.EmailAlreadyRegisteredException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;

import com.cityfeedback.backend.usermanagement.presentation.exceptionhandling.UserManagementExceptionHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UserManagementExceptionHandlerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new TestController())
                .setControllerAdvice(new UserManagementExceptionHandler())
                .build();
    }

    @Test
    void shouldReturn401WhenCredentialsAreInvalid() throws Exception {
        mockMvc.perform(get("/test/invalid-credentials"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message")
                        .value("Invalid email or password"));
    }

    @Test
    void shouldReturn409WhenEmailIsAlreadyRegistered() throws Exception {
        mockMvc.perform(get("/test/duplicate-email"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message")
                        .value("Email address is already registered"));
    }

    @Test
    void shouldReturn404WhenUserIsNotFound() throws Exception {
        mockMvc.perform(get("/test/user-not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message")
                        .value("User not found"));
    }

    @RestController
    static class TestController {

        @GetMapping("/test/invalid-credentials")
        void invalidCredentials() {
            throw new InvalidCredentialsException();
        }

        @GetMapping("/test/duplicate-email")
        void duplicateEmail() {
            throw new EmailAlreadyRegisteredException();
        }

        @GetMapping("/test/user-not-found")
        void userNotFound() {
            throw new UserNotFoundException();
        }
    }
}
