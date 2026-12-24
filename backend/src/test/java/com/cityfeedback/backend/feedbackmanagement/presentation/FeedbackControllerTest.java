package com.cityfeedback.backend.feedbackmanagement.presentation;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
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
import org.springframework.test.web.servlet.ResultActions;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class FeedbackControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private FeedbackCategoryRepository categoryRepository;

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
                    "firstName": "Test",
                    "lastName": "Citizen",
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

    private String authorizationHeader(AuthResponse user) {
        return user.tokenType() + " " + user.token();
    }

    private String createFeedbackRequestBody(
            String title,
            String description,
            UUID categoryId
    ) {
        return """
                {
                    "title": "%s",
                    "description": "%s",
                    "categoryId": "%s"
                }
                """.formatted(title, description, categoryId);
    }

    private ResultActions submitFeedback(
            AuthResponse citizen,
            String requestBody
    ) throws Exception {
        return mockMvc.perform(post("/api/feedbacks")
                .header(HttpHeaders.AUTHORIZATION, authorizationHeader(citizen))
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestBody));
    }

    private Feedback createFeedbackForCitizen(AuthResponse citizen) {
        Feedback feedback = new Feedback(
                "Broken streetlight",
                "The streetlight is not working",
                citizen.userId(),
                categoryId
        );

        feedbackRepository.save(feedback);

        return feedback;
    }

    // --------------------------------------------------
    // Tests
    // --------------------------------------------------

    @Test
    void shouldSubmitFeedbackAsAuthenticatedCitizen() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        String feedbackBody = createFeedbackRequestBody(
                "Broken streetlight",
                "The streetlight is not working",
                categoryId
        );

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.citizenFirstName").value("Test"))
                .andExpect(jsonPath("$.citizenLastName").value("Citizen"))
                .andExpect(jsonPath("$.citizenEmail").value(citizen.email()));

        var savedFeedbacks =
                feedbackRepository.findByCitizenId(citizen.userId());

        assertEquals(1, savedFeedbacks.size());
        assertEquals("Broken streetlight", savedFeedbacks.getFirst().getTitle());
        assertEquals(categoryId, savedFeedbacks.getFirst().getCategoryId());
    }

    @Test
    void shouldReturnOwnFeedbacksAsAuthenticatedCitizen() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        createFeedbackForCitizen(citizen);

        mockMvc.perform(get("/api/feedbacks/me")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Broken streetlight"))
                .andExpect(jsonPath("$[0].categoryId").value(categoryId.toString()))
                .andExpect(jsonPath("$[0].citizenFirstName").value("Test"))
                .andExpect(jsonPath("$[0].citizenLastName").value("Citizen"))
                .andExpect(jsonPath("$[0].citizenEmail").value(citizen.email()));
    }

    @Test
    void shouldReturnOwnFeedbackById() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        Feedback feedback = createFeedbackForCitizen(citizen);

        mockMvc.perform(get("/api/feedbacks/" + feedback.getId())
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(feedback.getId().toString()))
                .andExpect(jsonPath("$.title").value("Broken streetlight"))
                .andExpect(jsonPath("$.citizenFirstName").value("Test"))
                .andExpect(jsonPath("$.citizenLastName").value("Citizen"))
                .andExpect(jsonPath("$.citizenEmail").value(citizen.email()));
    }

    @Test
    void shouldForbidAccessToAnotherCitizensFeedback() throws Exception {
        AuthResponse citizenA = registerCitizenAndGetAuthResponse();
        AuthResponse citizenB = registerCitizenAndGetAuthResponse();

        Feedback feedback = createFeedbackForCitizen(citizenB);

        mockMvc.perform(get("/api/feedbacks/" + feedback.getId())
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizenA)))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturn400WhenSubmittingFeedbackWithBlankTitle() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        String feedbackBody = createFeedbackRequestBody(
                "   ",
                "The streetlight is not working",
                categoryId
        );

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenSubmittingFeedbackWithBlankDescription() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        String feedbackBody = createFeedbackRequestBody(
                "Broken streetlight",
                "   ",
                categoryId
        );

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenSubmittingFeedbackWithoutCategoryId() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        String feedbackBody = """
                {
                    "title": "Broken streetlight",
                    "description": "The streetlight is not working"
                }
                """;

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn404WhenSubmittingFeedbackWithNonExistingCategory() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        UUID nonExistingCategoryId = UUID.randomUUID();

        String feedbackBody = createFeedbackRequestBody(
                "Broken streetlight",
                "The streetlight is not working",
                nonExistingCategoryId
        );

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn409WhenSubmittingFeedbackWithInactiveCategory() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        FeedbackCategory inactiveCategory = new FeedbackCategory(
                "Inactive-" + UUID.randomUUID(),
                "Inactive test category"
        );

        inactiveCategory.deactivate();
        categoryRepository.save(inactiveCategory);

        String feedbackBody = createFeedbackRequestBody(
                "Broken streetlight",
                "The streetlight is not working",
                inactiveCategory.getCategoryId()
        );

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isConflict());
    }

    @Test
    void shouldReturn400WhenSubmittingFeedbackWithTooLongTitle() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        String feedbackBody = createFeedbackRequestBody(
                "A".repeat(151),
                "The streetlight is not working",
                categoryId
        );

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenSubmittingFeedbackWithTooLongDescription() throws Exception {
        AuthResponse citizen = registerCitizenAndGetAuthResponse();

        String feedbackBody = createFeedbackRequestBody(
                "Broken streetlight",
                "A".repeat(5001),
                categoryId
        );

        submitFeedback(citizen, feedbackBody)
                .andExpect(status().isBadRequest());
    }
}
