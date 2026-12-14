package com.cityfeedback.backend.usermanagement.infrastructure;

import com.cityfeedback.backend.usermanagement.infrastructure.security.CustomUserDetailsService;
import com.cityfeedback.backend.usermanagement.infrastructure.security.JwtAuthenticationFilter;
import com.cityfeedback.backend.usermanagement.infrastructure.security.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

import java.io.IOException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class JwtAuthenticationFilterTest {

    private JwtService jwtService;
    private CustomUserDetailsService userDetailsService;
    private JwtAuthenticationFilter filter;
    private FilterChain filterChain;

    @BeforeEach
    void setUp() {
        jwtService = mock(JwtService.class);
        userDetailsService = mock(CustomUserDetailsService.class);
        filterChain = mock(FilterChain.class);

        filter = new JwtAuthenticationFilter(
                jwtService,
                userDetailsService
        );

        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void executeFilter(String authorizationHeader)
            throws ServletException, IOException {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        if (authorizationHeader != null) {
            request.addHeader("Authorization", authorizationHeader);
        }

        filter.doFilter(request, response, filterChain);

        verify(filterChain).doFilter(request, response);
    }

    private UserDetails createEnabledUserDetails(boolean enabled) {
        return org.springframework.security.core.userdetails.User
                .withUsername("max@example.com")
                .password("hashed-password")
                .authorities("ROLE_CITIZEN")
                .disabled(!enabled)
                .build();
    }

    @Test
    void shouldContinueWhenAuthorizationHeaderIsMissing()
            throws ServletException, IOException {

        executeFilter(null);

        verifyNoInteractions(jwtService, userDetailsService);
    }

    @Test
    void shouldContinueWhenAuthorizationHeaderIsNotBearer()
            throws ServletException, IOException {

        executeFilter("Basic some-token");

        verifyNoInteractions(jwtService, userDetailsService);
    }

    @Test
    void shouldAuthenticateUserWithValidToken()
            throws ServletException, IOException {

        String email = "max@example.com";
        String token = "valid-token";

        UserDetails userDetails = createEnabledUserDetails(true);

        when(jwtService.extractEmail(token)).thenReturn(email);
        when(userDetailsService.loadUserByUsername(email))
                .thenReturn(userDetails);
        when(jwtService.isTokenValid(token, email)).thenReturn(true);

        executeFilter("Bearer " + token);

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        assertNotNull(authentication);
        assertSame(userDetails, authentication.getPrincipal());
        assertTrue(authentication.isAuthenticated());
    }

    @Test
    void shouldNotAuthenticateWhenTokenIsInvalid()
            throws ServletException, IOException {

        String email = "max@example.com";
        String token = "invalid-token";

        UserDetails userDetails = createEnabledUserDetails(true);

        when(jwtService.extractEmail(token)).thenReturn(email);
        when(userDetailsService.loadUserByUsername(email))
                .thenReturn(userDetails);
        when(jwtService.isTokenValid(token, email)).thenReturn(false);

        executeFilter("Bearer " + token);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void shouldNotAuthenticateWhenUserIsDisabled()
            throws ServletException, IOException {

        String email = "inactive@example.com";
        String token = "valid-token";

        UserDetails userDetails = createEnabledUserDetails(false);

        when(jwtService.extractEmail(token)).thenReturn(email);
        when(userDetailsService.loadUserByUsername(email))
                .thenReturn(userDetails);
        when(jwtService.isTokenValid(token, email)).thenReturn(true);

        executeFilter("Bearer " + token);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void shouldNotLoadUserWhenAuthenticationAlreadyExists()
            throws ServletException, IOException {

        Authentication existingAuthentication =
                new UsernamePasswordAuthenticationToken(
                        "existing-user",
                        null,
                        List.of()
                );

        SecurityContextHolder.getContext()
                .setAuthentication(existingAuthentication);

        when(jwtService.extractEmail("valid-token"))
                .thenReturn("max@example.com");

        executeFilter("Bearer valid-token");

        assertSame(
                existingAuthentication,
                SecurityContextHolder.getContext().getAuthentication()
        );

        verifyNoInteractions(userDetailsService);
        verify(jwtService, never())
                .isTokenValid(anyString(), anyString());
    }

    @Test
    void shouldClearSecurityContextWhenTokenExtractionFails()
            throws ServletException, IOException {

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        "existing-user",
                        null,
                        List.of()
                )
        );

        when(jwtService.extractEmail("invalid-token"))
                .thenThrow(new IllegalArgumentException("Invalid token"));

        executeFilter("Bearer invalid-token");

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }
}