package com.cityfeedback.backend.feedbackmanagement.presentation;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.testutils.TestAuthenticationHelper;
import com.cityfeedback.backend.usermanagement.presentation.responses.AuthResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class CategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private FeedbackCategoryRepository categoryRepository;

    @Autowired
    private com.cityfeedback.backend.usermanagement.application.services.UserService userService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private TestAuthenticationHelper authenticationHelper;

    private FeedbackCategory activeCategory;
    private FeedbackCategory inactiveCategory;

    @BeforeEach
    void setUp() {
        authenticationHelper = new TestAuthenticationHelper(mockMvc, objectMapper, userService);

        activeCategory =
                new FeedbackCategory("Infrastruktur-" + UUID.randomUUID(), "Probleme mit Straßen und Gehwegen");

        inactiveCategory = new FeedbackCategory("Umwelt-" + UUID.randomUUID(), "Probleme im Bereich Umwelt");
        inactiveCategory.deactivate();

        categoryRepository.save(activeCategory);
        categoryRepository.save(inactiveCategory);
    }

    // -------------------------------------------------------------------------
    // GET categories
    // -------------------------------------------------------------------------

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
        AuthResponse citizen = authenticationHelper.createUserAndLogin(UserRole.CITIZEN, "Test", "Citizen");

        JsonNode categories = getCategories(citizen);

        assertTrue(containsCategory(categories, activeCategory.getName()));
        assertFalse(containsCategory(categories, inactiveCategory.getName()));
    }

    @Test
    void shouldReturn401WhenUserIsNotAuthenticated() throws Exception {
        mockMvc.perform(get("/api/categories")).andExpect(status().isUnauthorized());
    }

    // -------------------------------------------------------------------------
    // POST categories
    // -------------------------------------------------------------------------

    @Test
    void shouldCreateCategoryAsAdmin() throws Exception {
        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "Verkehr",
                "description": "Probleme mit Verkehr und Verkehrssicherheit"
            }
            """;

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.categoryId").exists())
                .andExpect(jsonPath("$.name").value("Verkehr"))
                .andExpect(jsonPath("$.description").value("Probleme mit Verkehr und Verkehrssicherheit"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    void shouldForbidCitizenFromCreatingCategory() throws Exception {
        AuthResponse citizen = authenticationHelper.createUserAndLogin(UserRole.CITIZEN, "Test", "Citizen");

        String requestBody = """
            {
                "name": "Verkehr",
                "description": "Probleme mit Verkehr"
            }
            """;

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(citizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldForbidStaffFromCreatingCategory() throws Exception {
        AuthResponse staff = authenticationHelper.createUserAndLogin(UserRole.STAFF, "Test", "Staff");

        String requestBody = """
            {
                "name": "Verkehr",
                "description": "Probleme mit Verkehr"
            }
            """;

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturn409WhenCreatingCategoryWithDuplicateName() throws Exception {
        String categoryName = "Verkehr-" + UUID.randomUUID();

        categoryRepository.save(new FeedbackCategory(categoryName, "Bestehende Beschreibung"));

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "%s",
                "description": "Neue Beschreibung"
            }
            """.formatted(categoryName);

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    // -------------------------------------------------------------------------
    // PATCH categories
    // -------------------------------------------------------------------------

    @Test
    void shouldUpdateCategoryAsAdmin() throws Exception {
        FeedbackCategory category = new FeedbackCategory("Alte Kategorie", "Alte Beschreibung");
        categoryRepository.save(category);

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": false
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(
                        jsonPath("$.categoryId").value(category.getCategoryId().toString()))
                .andExpect(jsonPath("$.name").value("Neue Kategorie"))
                .andExpect(jsonPath("$.description").value("Neue Beschreibung"))
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void shouldForbidCitizenFromUpdatingCategory() throws Exception {
        FeedbackCategory category = createTestCategory();

        AuthResponse citizen = authenticationHelper.createUserAndLogin(UserRole.CITIZEN, "Test", "Citizen");

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": false
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(citizen))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldForbidStaffFromUpdatingCategory() throws Exception {
        FeedbackCategory category = createTestCategory();

        AuthResponse staff = authenticationHelper.createUserAndLogin(UserRole.STAFF, "Test", "Staff");

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": false
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(staff))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturn404WhenUpdatingNonExistingCategory() throws Exception {
        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "Neue Kategorie",
                "description": "Neue Beschreibung",
                "active": true
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + UUID.randomUUID())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void shouldReturn400WhenUpdatingCategoryWithBlankName() throws Exception {
        FeedbackCategory category = createTestCategory();

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": " ",
                "description": "Neue Beschreibung",
                "active": true
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldNotModifyCategoryWhenUpdatingWithDuplicateName() throws Exception {
        FeedbackCategory categoryToUpdate =
                new FeedbackCategory("Ursprüngliche Kategorie-" + UUID.randomUUID(), "Ursprüngliche Beschreibung");

        FeedbackCategory existingCategory =
                new FeedbackCategory("Bereits vorhandene Kategorie-" + UUID.randomUUID(), "Bestehende Beschreibung");

        String originalName = categoryToUpdate.getName();

        categoryRepository.save(categoryToUpdate);
        categoryRepository.save(existingCategory);

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "%s",
                "description": "Geänderte Beschreibung",
                "active": true
            }
            """.formatted(existingCategory.getName());

        mockMvc.perform(patch("/api/admin/categories/" + categoryToUpdate.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").isNotEmpty());

        FeedbackCategory categoryAfterRequest =
                categoryRepository.findById(categoryToUpdate.getCategoryId()).orElseThrow();

        assertEquals(originalName, categoryAfterRequest.getName());
        assertEquals("Ursprüngliche Beschreibung", categoryAfterRequest.getDescription());
    }

    @Test
    void shouldReturn400WhenUpdatingCategoryWithBlankDescription() throws Exception {
        FeedbackCategory category =
                new FeedbackCategory("Testkategorie-" + UUID.randomUUID(), "Ursprüngliche Beschreibung");

        categoryRepository.save(category);

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "description": "   "
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldUpdateOnlyDescriptionWhenOtherFieldsAreOmitted() throws Exception {
        FeedbackCategory category =
                new FeedbackCategory("Testkategorie-" + UUID.randomUUID(), "Ursprüngliche Beschreibung");

        categoryRepository.save(category);

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "description": "Neue Beschreibung"
            }
            """;

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(
                        jsonPath("$.categoryId").value(category.getCategoryId().toString()))
                .andExpect(jsonPath("$.name").value(category.getName()))
                .andExpect(jsonPath("$.description").value("Neue Beschreibung"))
                .andExpect(jsonPath("$.active").value(true));

        FeedbackCategory updatedCategory =
                categoryRepository.findById(category.getCategoryId()).orElseThrow();

        assertEquals(category.getName(), updatedCategory.getName());
        assertEquals("Neue Beschreibung", updatedCategory.getDescription());
        assertTrue(updatedCategory.isActive());
    }

    @Test
    void shouldReturn400WhenCreatingCategoryWithTooLongName() throws Exception {
        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "%s",
                "description": "Eine gültige Beschreibung"
            }
            """.formatted("A".repeat(101));

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenCreatingCategoryWithTooLongDescription() throws Exception {
        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "Gültige Kategorie",
                "description": "%s"
            }
            """.formatted("A".repeat(501));

        mockMvc.perform(post("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenUpdatingCategoryWithTooLongName() throws Exception {
        FeedbackCategory category =
                new FeedbackCategory("Testkategorie-" + UUID.randomUUID(), "Ursprüngliche Beschreibung");
        categoryRepository.save(category);

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "name": "%s"
            }
            """.formatted("A".repeat(101));

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenUpdatingCategoryWithTooLongDescription() throws Exception {
        FeedbackCategory category =
                new FeedbackCategory("Testkategorie-" + UUID.randomUUID(), "Ursprüngliche Beschreibung");
        categoryRepository.save(category);

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        String requestBody = """
            {
                "description": "%s"
            }
            """.formatted("A".repeat(501));

        mockMvc.perform(patch("/api/admin/categories/" + category.getCategoryId())
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturnAllCategoriesIncludingInactiveOnesForAdmin() throws Exception {
        FeedbackCategory activeCategory =
                new FeedbackCategory("Aktive Kategorie-" + UUID.randomUUID(), "Aktive Beschreibung");

        FeedbackCategory inactiveCategory =
                new FeedbackCategory("Inaktive Kategorie-" + UUID.randomUUID(), "Inaktive Beschreibung");
        inactiveCategory.deactivate();

        categoryRepository.save(activeCategory);
        categoryRepository.save(inactiveCategory);

        AuthResponse admin = authenticationHelper.createUserAndLogin(UserRole.ADMIN, "Test", "Admin");

        mockMvc.perform(get("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].categoryId")
                        .value(org.hamcrest.Matchers.hasItems(
                                activeCategory.getCategoryId().toString(),
                                inactiveCategory.getCategoryId().toString())));
    }

    @Test
    void shouldReturn403WhenStaffRequestsAllCategories() throws Exception {
        AuthResponse staff = authenticationHelper.createUserAndLogin(UserRole.STAFF, "Test", "Staff");

        mockMvc.perform(get("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(staff)))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturn403WhenCitizenRequestsAllCategories() throws Exception {
        AuthResponse citizen = authenticationHelper.createUserAndLogin(UserRole.CITIZEN, "Test", "Citizen");

        mockMvc.perform(get("/api/admin/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(citizen)))
                .andExpect(status().isForbidden());
    }

    // -------------------------------------------------------------------------
    // Test helpers
    // -------------------------------------------------------------------------

    private void assertActiveCategoriesAreReturned(UserRole role) throws Exception {
        AuthResponse user = authenticationHelper.createUserAndLogin(role, "Test", role.name());

        JsonNode categories = getCategories(user);

        assertTrue(containsCategory(categories, activeCategory.getName()), "Active category should be returned");
    }

    private FeedbackCategory createTestCategory() {
        FeedbackCategory category = new FeedbackCategory("Testkategorie-" + UUID.randomUUID(), "Testbeschreibung");

        categoryRepository.save(category);
        return category;
    }

    private JsonNode getCategories(AuthResponse user) throws Exception {
        String response = mockMvc.perform(get("/api/categories")
                        .header(HttpHeaders.AUTHORIZATION, authenticationHelper.authorizationHeader(user)))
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
}
