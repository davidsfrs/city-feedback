package com.cityfeedback.backend.usermanagement.presentation;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.infrastructure.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.hamcrest.Matchers.hasItems;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import com.cityfeedback.backend.usermanagement.domain.model.AccountStatus;
import org.springframework.test.annotation.DirtiesContext;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@AutoConfigureMockMvc
class AdminUserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    private User registerUser(String firstName, String lastName, String email) {
        return userService.registerCitizen(new RegisterUserCommand(
                firstName, lastName, email, "securePassword123"
        ));
    }

    private String adminToken(User admin) {
        return jwtService.generateToken(admin.getEmail().value(), UserRole.ADMIN);
    }

    @Test
    void shouldAllowAdminToChangeUserRole() throws Exception {
        User citizen = registerUser("Max", "Mustermann", "role-target@example.com");
        User admin = registerUser("Admin", "User", "role-admin@example.com");

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        mockMvc.perform(patch("/api/admin/users/" + citizen.getId() + "/role")
                        .header("Authorization", "Bearer " + adminToken(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "role": "STAFF"
                                }
                                """))
                .andExpect(status().isNoContent());
    }

    @Test
    void shouldForbidCitizenFromChangingUserRole() throws Exception {
        User targetUser = registerUser("Lisa", "Musterfrau", "lisa@example.com");
        User citizen = registerUser("Max", "Mustermann", "max@example.com");

        String token = jwtService.generateToken(
                citizen.getEmail().value(), citizen.getRole()
        );

        mockMvc.perform(patch("/api/admin/users/" + targetUser.getId() + "/role")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "role": "STAFF"
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturnNotFoundWhenChangingRoleOfUnknownUser() throws Exception {
        User admin = registerUser(
                "Admin", "User", "unknown-test-admin@example.com"
        );

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        mockMvc.perform(patch(
                        "/api/admin/users/" + UUID.randomUUID() + "/role")
                        .header("Authorization", "Bearer " + adminToken(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "role": "STAFF"
                                }
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void shouldReturnAllUsersWithoutPasswordHashes() throws Exception {
        registerUser("Max", "Mustermann", "overview-max@example.com");
        User admin = registerUser("Admin", "User", "overview-admin@example.com");

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].email",
                        hasItems("overview-max@example.com", "overview-admin@example.com")))
                .andExpect(jsonPath("$[*].passwordHash").doesNotExist());
    }

    @Test
    void shouldForbidCitizenFromViewingAllUsers() throws Exception {
        User citizen = registerUser(
                "Max", "Mustermann", "overview-access-citizen@example.com"
        );

        String token = jwtService.generateToken(
                citizen.getEmail().value(), citizen.getRole()
        );

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldReturnUnauthorizedWhenNoTokenIsProvided() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldAllowAdminToDeactivateUser() throws Exception {
        User citizen = registerUser(
                "Max", "Mustermann", "deactivate-target@example.com"
        );
        User admin = registerUser(
                "Admin", "User", "deactivate-admin@example.com"
        );

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        mockMvc.perform(patch(
                        "/api/admin/users/" + citizen.getId() + "/deactivate")
                        .header("Authorization", "Bearer " + adminToken(admin)))
                .andExpect(status().isNoContent());
    }

    @Test
    void shouldAllowAdminToActivateUser() throws Exception {
        User citizen = registerUser(
                "Max", "Mustermann", "activate-target@example.com"
        );

        User admin = registerUser(
                "Admin", "User", "activate-admin@example.com"
        );

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        userService.deactivateUser(citizen.getId(), admin.getId());

        mockMvc.perform(patch(
                        "/api/admin/users/" + citizen.getId() + "/activate")
                        .header("Authorization", "Bearer " + adminToken(admin)))
                .andExpect(status().isNoContent());
    }

    @Test
    void shouldForbidCitizenFromDeactivatingUser() throws Exception {
        User citizen = registerUser(
                "Max", "Mustermann", "deactivate-forbidden@example.com"
        );
        User target = registerUser(
                "Lisa", "Musterfrau", "deactivate-target-citizen@example.com"
        );

        String token = jwtService.generateToken(
                citizen.getEmail().value(), citizen.getRole()
        );

        mockMvc.perform(patch(
                        "/api/admin/users/" + target.getId() + "/deactivate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldForbidCitizenFromActivatingUser() throws Exception {
        User citizen = registerUser(
                "Max", "Mustermann", "activate-forbidden-citizen@example.com"
        );
        User target = registerUser(
                "Lisa", "Musterfrau", "activate-forbidden-target@example.com"
        );

        String token = jwtService.generateToken(
                citizen.getEmail().value(), citizen.getRole()
        );

        mockMvc.perform(patch(
                        "/api/admin/users/" + target.getId() + "/activate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldRejectAdminSelfDeactivation() throws Exception {
        User admin = registerUser(
                "Maria", "Schneider", "self-deactivation-admin@example.com"
        );

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        mockMvc.perform(patch(
                        "/api/admin/users/" + admin.getId() + "/deactivate")
                        .header("Authorization", "Bearer " + adminToken(admin)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        "Administrators cannot deactivate their own account"
                ));

        assertEquals(
                AccountStatus.ACTIVE,
                userService.findById(admin.getId()).getAccountStatus()
        );
    }

    @Test
    @DirtiesContext(methodMode = DirtiesContext.MethodMode.BEFORE_METHOD)
    void shouldReturnConflictWhenDemotingLastActiveAdmin() throws Exception {
        User admin = registerUser(
                "Maria",
                "Schneider",
                "last-active-admin@example.com"
        );

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        mockMvc.perform(patch(
                        "/api/admin/users/" + admin.getId() + "/role")
                        .header("Authorization", "Bearer " + adminToken(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "role": "CITIZEN"
                            }
                            """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        "At least one active administrator must remain"
                ));

        assertEquals(
                UserRole.ADMIN,
                userService.findById(admin.getId()).getRole()
        );
    }
}
