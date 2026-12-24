package com.cityfeedback.backend.feedbackmanagement.presentation;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Comment;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class CommentControllerTest {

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
                "Comment-Test-" + UUID.randomUUID(),
                "Category for comment tests"
        );

        categoryId = category.getCategoryId();
        categoryRepository.save(category);
    }

    // --------------------------------------------------
    // Helper methods
    // --------------------------------------------------

    private AuthResponse registerCitizen() throws Exception {
        return registerUser("citizen");
    }

    private AuthResponse registerStaff() throws Exception {
        AuthResponse registration = registerUser("staff");

        userService.changeUserRole(registration.userId(), UserRole.STAFF);

        return loginUser(registration.email());
    }

    private AuthResponse registerAdmin() throws Exception {
        AuthResponse registration = registerUser("admin");

        userService.changeUserRole(registration.userId(), UserRole.ADMIN);

        return loginUser(registration.email());
    }

    private AuthResponse registerUser(String prefix) throws Exception {
        String email = prefix + "-" + UUID.randomUUID() + "@example.com";

        String registerBody = """
                {
                    "firstName": "Test",
                    "lastName": "User",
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

    private AuthResponse loginUser(String email) throws Exception {
        String loginBody = """
                {
                    "email": "%s",
                    "password": "SecurePassword123"
                }
                """.formatted(email);

        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readValue(response, AuthResponse.class);
    }

    private String authorizationHeader(AuthResponse user) {
        return user.tokenType() + " " + user.token();
    }

    private String createCommentRequestBody(String content) {
        return """
                {
                    "content": "%s"
                }
                """.formatted(content);
    }

    private Feedback createFeedback(AuthResponse citizen) {
        Feedback feedback = new Feedback(
                "Broken streetlight",
                "The streetlight is not working",
                citizen.userId(),
                categoryId
        );

        feedbackRepository.save(feedback);

        return feedback;
    }

    private Comment createComment(Feedback feedback, AuthResponse author) {
        Comment comment = feedback.addComment(
                author.userId(),
                "Existing test comment"
        );

        feedbackRepository.save(feedback);

        return comment;
    }

    // --------------------------------------------------
    // POST /api/feedbacks/{feedbackId}/comments
    // --------------------------------------------------

    @Test
    void shouldCreateCommentAsCitizen() throws Exception {
        AuthResponse citizen = registerCitizen();
        Feedback feedback = createFeedback(citizen);

        mockMvc.perform(post(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("Broken streetlight")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.feedbackId")
                        .value(feedback.getId().toString()))
                .andExpect(jsonPath("$.authorId")
                        .value(citizen.userId().toString()))
                .andExpect(jsonPath("$.authorFirstName").value("Test"))
                .andExpect(jsonPath("$.authorLastName").value("User"))
                .andExpect(jsonPath("$.authorRole").value("CITIZEN"))
                .andExpect(jsonPath("$.content").value("Broken streetlight"));

        assertEquals(
                1,
                feedbackRepository.findById(feedback.getId())
                        .orElseThrow()
                        .getComments()
                        .size()
        );
    }

    @Test
    void shouldCreateCommentAsStaff() throws Exception {
        AuthResponse citizen = registerCitizen();
        AuthResponse staff = registerStaff();

        Feedback feedback = createFeedback(citizen);

        mockMvc.perform(post(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("Staff comment")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.authorId")
                        .value(staff.userId().toString()))
                .andExpect(jsonPath("$.content").value("Staff comment"));
    }

    @Test
    void shouldReturn400WhenCreatingCommentWithBlankContent() throws Exception {
        AuthResponse citizen = registerCitizen();
        Feedback feedback = createFeedback(citizen);

        mockMvc.perform(post(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("   ")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenCreatingCommentWithTooLongContent() throws Exception {
        AuthResponse citizen = registerCitizen();
        Feedback feedback = createFeedback(citizen);

        mockMvc.perform(post(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("A".repeat(1001))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn404WhenCreatingCommentForNonExistingFeedback() throws Exception {
        AuthResponse citizen = registerCitizen();

        mockMvc.perform(post(
                        "/api/feedbacks/" + UUID.randomUUID() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("Test comment")))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldCreateCommentAsAdmin() throws Exception {
        AuthResponse citizen = registerCitizen();
        AuthResponse admin = registerAdmin();

        Feedback feedback = createFeedback(citizen);

        mockMvc.perform(post(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("Admin comment")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.authorId")
                        .value(admin.userId().toString()))
                .andExpect(jsonPath("$.content").value("Admin comment"));

        assertEquals(
                1,
                feedbackRepository.findById(feedback.getId())
                        .orElseThrow()
                        .getComments()
                        .size()
        );
    }

    @Test
    void shouldReturnCommentsAsAdmin() throws Exception {
        AuthResponse citizen = registerCitizen();
        AuthResponse admin = registerAdmin();

        Feedback feedback = createFeedback(citizen);
        createComment(feedback, citizen);

        mockMvc.perform(get(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].content")
                        .value("Existing test comment"));
    }

    @Test
    void shouldAllowAdminToAccessComment() throws Exception {
        AuthResponse citizen = registerCitizen();
        AuthResponse admin = registerAdmin();

        Feedback feedback = createFeedback(citizen);
        Comment comment = createComment(feedback, citizen);

        mockMvc.perform(get("/api/comments/" + comment.getId())
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id")
                        .value(comment.getId().toString()))
                .andExpect(jsonPath("$.content")
                        .value("Existing test comment"));
    }

    // --------------------------------------------------
    // GET /api/feedbacks/{feedbackId}/comments
    // --------------------------------------------------

    @Test
    void shouldReturnCommentsAsFeedbackOwner() throws Exception {
        AuthResponse citizen = registerCitizen();
        Feedback feedback = createFeedback(citizen);
        createComment(feedback, citizen);

        mockMvc.perform(get(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].content")
                        .value("Existing test comment"));
    }

    @Test
    void shouldForbidCitizenFromAccessingAnotherCitizensComments() throws Exception {
        AuthResponse owner = registerCitizen();
        AuthResponse anotherCitizen = registerCitizen();

        Feedback feedback = createFeedback(owner);
        createComment(feedback, owner);

        mockMvc.perform(get(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(anotherCitizen)))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturnCommentsAsStaff() throws Exception {
        AuthResponse citizen = registerCitizen();
        AuthResponse staff = registerStaff();

        Feedback feedback = createFeedback(citizen);
        createComment(feedback, citizen);

        mockMvc.perform(get(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void shouldReturn404WhenFeedbackDoesNotExist() throws Exception {
        AuthResponse citizen = registerCitizen();

        mockMvc.perform(get(
                        "/api/feedbacks/" + UUID.randomUUID() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen)))
                .andExpect(status().isNotFound());
    }


    @Test
    void shouldForbidCitizenFromCommentingOnAnotherCitizensFeedback() throws Exception {
        AuthResponse owner = registerCitizen();
        AuthResponse anotherCitizen = registerCitizen();

        Feedback feedback = createFeedback(owner);

        mockMvc.perform(post(
                        "/api/feedbacks/" + feedback.getId() + "/comments")
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(anotherCitizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("Unauthorized comment")))
                .andExpect(status().isForbidden());

        assertEquals(
                0,
                feedbackRepository.findById(feedback.getId())
                        .orElseThrow()
                        .getComments()
                        .size()
        );
    }

    // --------------------------------------------------
    // GET /api/comments/{commentId}
    // --------------------------------------------------

    @Test
    void shouldReturnCommentAsAuthor() throws Exception {
        AuthResponse citizen = registerCitizen();
        Feedback feedback = createFeedback(citizen);
        Comment comment = createComment(feedback, citizen);

        mockMvc.perform(get("/api/comments/" + comment.getId())
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(comment.getId().toString()))
                .andExpect(jsonPath("$.content").value("Existing test comment"));
    }

    @Test
    void shouldForbidAnotherCitizenFromAccessingComment() throws Exception {
        AuthResponse owner = registerCitizen();
        AuthResponse anotherCitizen = registerCitizen();

        Feedback feedback = createFeedback(owner);
        Comment comment = createComment(feedback, owner);

        mockMvc.perform(get("/api/comments/" + comment.getId())
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(anotherCitizen)))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldAllowStaffToAccessComment() throws Exception {
        AuthResponse citizen = registerCitizen();
        AuthResponse staff = registerStaff();

        Feedback feedback = createFeedback(citizen);
        Comment comment = createComment(feedback, citizen);

        mockMvc.perform(get("/api/comments/" + comment.getId())
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(staff)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(comment.getId().toString()));
    }

    @Test
    void shouldReturn404WhenCommentDoesNotExist() throws Exception {
        AuthResponse citizen = registerCitizen();

        mockMvc.perform(get("/api/comments/" + UUID.randomUUID())
                        .header(HttpHeaders.AUTHORIZATION,
                                authorizationHeader(citizen)))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn401WhenUnauthenticatedUserTriesToGetCommentById() throws Exception {
        AuthResponse citizen = registerCitizen();

        Feedback feedback = createFeedback(citizen);
        Comment comment = createComment(feedback, citizen);

        mockMvc.perform(get("/api/comments/" + comment.getId()))
                .andExpect(status().isUnauthorized());
    }

    // --------------------------------------------------
    // Authentication
    // --------------------------------------------------

    @Test
    void shouldReturn401WhenCreatingCommentWithoutAuthentication() throws Exception {
        mockMvc.perform(post(
                        "/api/feedbacks/" + UUID.randomUUID() + "/comments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createCommentRequestBody("Test comment")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn401WhenGettingCommentsWithoutAuthentication() throws Exception {
        mockMvc.perform(get(
                        "/api/feedbacks/" + UUID.randomUUID() + "/comments"))
                .andExpect(status().isUnauthorized());
    }
}
