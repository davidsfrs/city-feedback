package com.cityfeedback.backend.config;

import com.cityfeedback.backend.usermanagement.application.ports.TokenGenerator;
import com.cityfeedback.backend.usermanagement.application.services.AuthenticationService;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AuthenticationConfig {

    @Bean
    public AuthenticationService authenticationService(
            UserService userService,
            TokenGenerator tokenGenerator
    ) {
        return new AuthenticationService(userService, tokenGenerator);
    }
}