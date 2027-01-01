package com.cityfeedback.backend.testutils;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.application.commands.ChangeUserRoleCommand;
import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.presentation.responses.AuthResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

public class TestAuthenticationHelper {

    private static final String PASSWORD = "SecurePassword123";

    private final MockMvc mockMvc;
    private final ObjectMapper objectMapper;
    private final UserService userService;

    public TestAuthenticationHelper(MockMvc mockMvc, ObjectMapper objectMapper, UserService userService) {
        this.mockMvc = mockMvc;
        this.objectMapper = objectMapper;
        this.userService = userService;
    }

    public AuthResponse createUserAndLogin(UserRole role, String firstName, String lastName) throws Exception {

        String email = role.name().toLowerCase() + "-" + UUID.randomUUID() + "@example.com";

        var user = userService.registerCitizen(new RegisterUserCommand(firstName, lastName, email, PASSWORD));

        if (role != UserRole.CITIZEN) {
            userService.changeUserRole(new ChangeUserRoleCommand(user.getId(), role));
        }

        String loginBody = """
            {
                "email": "%s",
                "password": "%s"
            }
            """.formatted(email, PASSWORD);

        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readValue(response, AuthResponse.class);
    }

    public String authorizationHeader(AuthResponse user) {
        return user.tokenType() + " " + user.token();
    }
}
