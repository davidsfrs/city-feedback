package com.cityfeedback.backend.feedbackmanagement.presentation;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.presentation.responses.AuthResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class StaffFeedbackControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private FeedbackCategoryRepository categoryRepository;

    @Autowired
    private UserService userService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private UUID categoryId;

    @BeforeEach
    void setUp() {
        FeedbackCategory category = new FeedbackCategory(
                "Infrastructure-" + UUID.randomUUID(),
                "Infrastructure issues"
        );

        categoryId = category.getCategoryId();
        categoryRepository.save(category);
    }

    // --------------------------------------------------
    // Helper methods
    // --------------------------------------------------

    private AuthResponse registerCitizenAndGetAuthResponse() throws Exception {
        String email = "citizen-" + UUID.randomUUID() + "@example.com";

        String registerBody = """
                {
                    "firstName": "Max",
                    "lastName": "Mustermann",
                    "email": "%s",
                    "password": "SecurePassword123"
                }
                """.formatted(email);

        String response = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerBody))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readValue(response, AuthResponse.class);
    }

    private AuthResponse registerStaffAndGetAuthResponse() throws Exception {
        String email = "staff-" + UUID.randomUUID() + "@example.com";

        String registerBody = """
                {
                    "firstName": "Staff",
                    "lastName": "User",
                    "email": "%s",
                    "password": "SecurePassword123"
                }
                """.formatted(email);

        String registerResponse = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerBody))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        AuthResponse registration =
                objectMapper.readValue(registerResponse, AuthResponse.class);

        userService.changeUserRole(registration.userId(), UserRole.STAFF);

        // Erneut anmelden, damit der JWT die aktualisierte Rolle enthält
        String loginBody = """
                {
                    "email": "%s",
                    "password": "SecurePassword123"
                }
                """.formatted(email);

        String loginResponse = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readValue(loginResponse, AuthResponse.class);
    }

    private UUID createFeedbackAsCitizen(AuthResponse citizen) throws Exception {
        String feedbackBody = """
                {
                    "title": "Broken streetlight",
                    "description": "The streetlight is not working",
                    "categoryId": "%s"
                }
                """.formatted(categoryId);

        mockMvc.perform(post("/api/feedbacks")
                        .header(HttpHeaders.AUTHORIZATION,
                                citizen.tokenType() + " " + citizen.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(feedbackBody))
                .andExpect(status().isCreated());

        return feedbackRepository
                .findByCitizenId(citizen.userId())
                .getFirst()
                .getId();
    }

    // --------------------------------------------------
    // Tests
    // --------------------------------------------------

    @Test
    void shouldReturnAllFeedbacksAsStaff() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();
        UUID feedbackId = createFeedbackAsCitizen(citizen);

        AuthResponse staff = registerStaffAndGetAuthResponse();

        mockMvc.perform(get("/api/staff/feedbacks")
                        .header(HttpHeaders.AUTHORIZATION,
                                staff.tokenType() + " " + staff.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[?(@.id == '%s')].citizenFirstName"
                        .formatted(feedbackId))
                        .value(org.hamcrest.Matchers.contains("Max")))
                .andExpect(jsonPath("$[?(@.id == '%s')].citizenLastName"
                        .formatted(feedbackId))
                        .value(org.hamcrest.Matchers.contains("Mustermann")))
                .andExpect(jsonPath("$[?(@.id == '%s')].citizenEmail"
                        .formatted(feedbackId))
                        .value(org.hamcrest.Matchers.contains(citizen.email())));
    }

    @Test
    void shouldForbidCitizenFromAccessingAllFeedbacks() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        mockMvc.perform(get("/api/staff/feedbacks")
                        .header(HttpHeaders.AUTHORIZATION,
                                citizen.tokenType() + " " + citizen.token()))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturnFeedbackByIdAsStaff() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        UUID feedbackId = createFeedbackAsCitizen(citizen);

        AuthResponse staff = registerStaffAndGetAuthResponse();

        mockMvc.perform(get("/api/staff/feedbacks/" + feedbackId)
                        .header(HttpHeaders.AUTHORIZATION,
                                staff.tokenType() + " " + staff.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(feedbackId.toString()))
                .andExpect(jsonPath("$.title").value("Broken streetlight"))
                .andExpect(jsonPath("$.citizenFirstName").value("Max"))
                .andExpect(jsonPath("$.citizenLastName").value("Mustermann"))
                .andExpect(jsonPath("$.citizenEmail").value(citizen.email()));
    }

    @Test
    void shouldChangeFeedbackStatusAsStaff() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        UUID feedbackId = createFeedbackAsCitizen(citizen);

        AuthResponse staff = registerStaffAndGetAuthResponse();

        String statusBody = """
                {
                    "status": "UNDER_REVIEW"
                }
                """;

        mockMvc.perform(patch("/api/staff/feedbacks/" + feedbackId + "/status")
                        .header(HttpHeaders.AUTHORIZATION,
                                staff.tokenType() + " " + staff.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(statusBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UNDER_REVIEW"))
                .andExpect(jsonPath("$.citizenFirstName").value("Max"))
                .andExpect(jsonPath("$.citizenLastName").value("Mustermann"))
                .andExpect(jsonPath("$.citizenEmail").value(citizen.email()));

        assertEquals(
                FeedbackStatus.UNDER_REVIEW,
                feedbackRepository.findById(feedbackId)
                        .orElseThrow()
                        .getStatus()
        );
    }

    @Test
    void shouldForbidCitizenFromChangingFeedbackStatus() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        UUID feedbackId = createFeedbackAsCitizen(citizen);

        String statusBody = """
                {
                    "status": "UNDER_REVIEW"
                }
                """;

        mockMvc.perform(patch("/api/staff/feedbacks/" + feedbackId + "/status")
                        .header(HttpHeaders.AUTHORIZATION,
                                citizen.tokenType() + " " + citizen.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(statusBody))
                .andExpect(status().isForbidden());

        assertEquals(
                FeedbackStatus.SUBMITTED,
                feedbackRepository.findById(feedbackId)
                        .orElseThrow()
                        .getStatus()
        );
    }

    @Test
    void shouldReturn404WhenStaffRequestsNonExistingFeedback() throws Exception {
        AuthResponse staff = registerStaffAndGetAuthResponse();

        UUID nonExistingId = UUID.randomUUID();

        mockMvc.perform(get("/api/staff/feedbacks/" + nonExistingId)
                        .header(HttpHeaders.AUTHORIZATION,
                                staff.tokenType() + " " + staff.token()))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn409WhenStatusTransitionIsInvalid() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        UUID feedbackId = createFeedbackAsCitizen(citizen);

        AuthResponse staff = registerStaffAndGetAuthResponse();

        String statusBody = """
                {
                    "status": "RESOLVED"
                }
                """;

        mockMvc.perform(patch("/api/staff/feedbacks/" + feedbackId + "/status")
                        .header(HttpHeaders.AUTHORIZATION,
                                staff.tokenType() + " " + staff.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(statusBody))
                .andExpect(status().isConflict());

        assertEquals(
                FeedbackStatus.SUBMITTED,
                feedbackRepository.findById(feedbackId)
                        .orElseThrow()
                        .getStatus()
        );
    }

    @Test
    void shouldReturnErrorResponseWhenFeedbackDoesNotExist() throws Exception {
        AuthResponse staff = registerStaffAndGetAuthResponse();
        UUID nonExistingId = UUID.randomUUID();

        mockMvc.perform(get("/api/staff/feedbacks/" + nonExistingId)
                        .header(
                                HttpHeaders.AUTHORIZATION,
                                staff.tokenType() + " " + staff.token()
                        ))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message")
                        .value("Feedback not found: " + nonExistingId));
    }
}
