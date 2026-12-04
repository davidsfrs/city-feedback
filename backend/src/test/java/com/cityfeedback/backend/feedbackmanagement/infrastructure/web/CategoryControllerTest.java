
package com.cityfeedback.backend.feedbackmanagement.infrastructure.web;

import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategoryRepository;
import com.cityfeedback.backend.usermanagement.application.UserService;
import com.cityfeedback.backend.usermanagement.application.dto.AuthResponse;
import com.cityfeedback.backend.usermanagement.domain.UserRole;
import com.fasterxml.jackson.databind.JsonNode;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class CategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private FeedbackCategoryRepository categoryRepository;

    @Autowired
    private UserService userService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private FeedbackCategory activeCategory;
    private FeedbackCategory inactiveCategory;

    @BeforeEach
    void setUp() {
        activeCategory = new FeedbackCategory(
                "Infrastruktur-" + UUID.randomUUID(),
                "Probleme mit Straßen und Gehwegen"
        );

        inactiveCategory = new FeedbackCategory(
                "Umwelt-" + UUID.randomUUID(),
                "Probleme im Bereich Umwelt"
        );

        inactiveCategory.deactivate();

        categoryRepository.save(activeCategory);
        categoryRepository.save(inactiveCategory);
    }

    @Test
    void shouldReturnActiveCategoriesAsCitizen() throws Exception {
        assertActiveCategoriesAreReturned(UserRole.CITIZEN);
    }

    @Test
    void shouldReturnActiveCategoriesAsStaff() throws Exception {
        assertActiveCategoriesAreReturned(UserRole.STAFF);
    }

    @Test
    void shouldReturnActiveCategoriesAsAdmin() throws Exception {
        assertActiveCategoriesAreReturned(UserRole.ADMIN);
    }

    @Test
    void shouldNotReturnInactiveCategories() throws Exception {
        AuthResponse citizen = createUserAndLogin(UserRole.CITIZEN);

        JsonNode categories = getCategories(citizen);

        assertTrue(containsCategory(categories, activeCategory.getName()));
        assertFalse(containsCategory(categories, inactiveCategory.getName()));
    }

    @Test
    void shouldReturn401WhenUserIsNotAuthenticated() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldCreateCategoryAsAdmin() throws Exception {
        AuthResponse admin = createUserAndLogin(UserRole.ADMIN);

        String requestBody = """
            {
                "name": "Verkehr",
                "description": "Probleme mit Verkehr und Verkehrssicherheit"
            }
            """;

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION,
                                admin.tokenType() + " " + admin.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.categoryId").exists())
                .andExpect(jsonPath("$.name").value("Verkehr"))
                .andExpect(jsonPath("$.description")
                        .value("Probleme mit Verkehr und Verkehrssicherheit"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    void shouldForbidCitizenFromCreatingCategory() throws Exception {
        AuthResponse citizen = createUserAndLogin(UserRole.CITIZEN);

        String requestBody = """
            {
                "name": "Verkehr",
                "description": "Probleme mit Verkehr"
            }
            """;

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION,
                                citizen.tokenType() + " " + citizen.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldForbidStaffFromCreatingCategory() throws Exception {
        AuthResponse staff = createUserAndLogin(UserRole.STAFF);

        String requestBody = """
            {
                "name": "Verkehr",
                "description": "Probleme mit Verkehr"
            }
            """;

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION,
                                staff.tokenType() + " " + staff.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldUpdateCategoryAsAdmin() throws Exception {
        FeedbackCategory category = new FeedbackCategory(
                "Alte Kategorie",
                "Alte Beschreibung"
        );
        categoryRepository.save(category);

        AuthResponse admin = createUserAndLogin(UserRole.ADMIN);

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": false
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categoryId").value(category.getCategoryId().toString()))
                .andExpect(jsonPath("$.name").value("Neue Kategorie"))
                .andExpect(jsonPath("$.description").value("Neue Beschreibung"))
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void shouldForbidCitizenFromUpdatingCategory() throws Exception {
        FeedbackCategory category = new FeedbackCategory(
                "Testkategorie-" + UUID.randomUUID(),
                "Testbeschreibung"
        );
        categoryRepository.save(category);

        AuthResponse citizen = createUserAndLogin(UserRole.CITIZEN);

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": false
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader(citizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldForbidStaffFromUpdatingCategory() throws Exception {
        FeedbackCategory category = new FeedbackCategory(
                "Testkategorie-" + UUID.randomUUID(),
                "Testbeschreibung"
        );
        categoryRepository.save(category);

        AuthResponse staff = createUserAndLogin(UserRole.STAFF);

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": false
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    private void assertActiveCategoriesAreReturned(UserRole role)
            throws Exception {
        AuthResponse user = createUserAndLogin(role);

        JsonNode categories = getCategories(user);

        assertTrue(
                containsCategory(categories, activeCategory.getName()),
                "Active category should be returned"
        );
    }

    private AuthResponse createUserAndLogin(UserRole role) throws Exception {
        String email = role.name().toLowerCase()
                + "-" + UUID.randomUUID() + "@example.com";
        String password = "SecurePassword123";

        var user = userService.registerCitizen(
                "Test",
                role.name(),
                email,
                password
        );

        if (role != UserRole.CITIZEN) {
            userService.changeUserRole(user.getId(), role);
        }

        return login(email, password);
    }

    private AuthResponse login(String email, String password) throws Exception {
        String requestBody = """
                {
                    "email": "%s",
                    "password": "%s"
                }
                """.formatted(email, password);

        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readValue(response, AuthResponse.class);
    }

    private JsonNode getCategories(AuthResponse user) throws Exception {
        String response = mockMvc.perform(get("/api/categories")
                        .header(
                                HttpHeaders.AUTHORIZATION,
                                user.tokenType() + " " + user.token()
                        ))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readTree(response);
    }

    private boolean containsCategory(JsonNode categories, String name) {
        for (JsonNode category : categories) {
            if (name.equals(category.path("name").asText())) {
                return true;
            }
        }

        return false;
    }

    private String authorizationHeader(AuthResponse user) {
        return user.tokenType() + " " + user.token();
    }

    @Test
    void shouldReturn404WhenUpdatingNonExistingCategory() throws Exception {
        AuthResponse admin = createUserAndLogin(UserRole.ADMIN);

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": true
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + UUID.randomUUID())
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn400WhenUpdatingCategoryWithBlankName() throws Exception {
        FeedbackCategory category = new FeedbackCategory(
                "Testkategorie-" + UUID.randomUUID(),
                "Testbeschreibung"
        );
        categoryRepository.save(category);

        AuthResponse admin = createUserAndLogin(UserRole.ADMIN);

        String requestBody = """
            {
                "name": " ",
                "description": "Neue Beschreibung",
                "active": true
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenUpdatingCategoryWithoutActiveStatus() throws Exception {
        FeedbackCategory category = new FeedbackCategory(
                "Testkategorie-" + UUID.randomUUID(),
                "Testbeschreibung"
        );
        categoryRepository.save(category);

        AuthResponse admin = createUserAndLogin(UserRole.ADMIN);

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung"
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }
}