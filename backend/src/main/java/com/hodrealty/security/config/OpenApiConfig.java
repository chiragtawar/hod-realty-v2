package com.hodrealty.security.config;

import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public GroupedOpenApi ownerPortalApi() {
        return GroupedOpenApi.builder()
                .group("owner-portal")
                .pathsToMatch("/api/owner/**")
                .build();
    }

    @Bean
    public GroupedOpenApi tenantPortalApi() {
        return GroupedOpenApi.builder()
                .group("tenant-portal")
                .pathsToMatch("/api/tenant/**")
                .build();
    }

    @Bean
    public GroupedOpenApi sharedAuthApi() {
        return GroupedOpenApi.builder()
                .group("shared-auth")
                .pathsToMatch("/api/auth/**", "/api/health")
                .build();
    }
}
