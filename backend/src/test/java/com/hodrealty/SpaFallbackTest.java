package com.hodrealty;

import com.hodrealty.security.config.SecurityConfig;
import com.hodrealty.security.config.WebMvcConfig;
import com.hodrealty.security.controller.SpaFallbackController;
import com.hodrealty.security.controller.AuthController;
import com.hodrealty.security.service.AuthService;
import com.hodrealty.security.service.OtpService;
import com.hodrealty.security.filter.JwtAuthenticationFilter;
import com.hodrealty.security.context.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {SpaFallbackController.class, AuthController.class})
@Import({SecurityConfig.class, WebMvcConfig.class, JwtAuthenticationFilter.class})
class SpaFallbackTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthService authService;

    @MockBean
    private OtpService otpService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
    @DisplayName("Root path '/' should succeed")
    void testRootPathSucceeds() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Owner route '/owner' should route to SpaFallbackController and forward to index.html")
    void testOwnerPathForwardsToSpa() throws Exception {
        mockMvc.perform(get("/owner"))
                .andExpect(status().isOk())
                .andExpect(view().name("forward:/index.html"));
    }

    @Test
    @DisplayName("Nested owner route '/owner/rooms' should forward to index.html")
    void testNestedOwnerPathForwardsToSpa() throws Exception {
        mockMvc.perform(get("/owner/rooms"))
                .andExpect(status().isOk())
                .andExpect(view().name("forward:/index.html"));
    }

    @Test
    @DisplayName("Tenant route '/tenant' should forward to index.html")
    void testTenantPathForwardsToSpa() throws Exception {
        mockMvc.perform(get("/tenant"))
                .andExpect(status().isOk())
                .andExpect(view().name("forward:/index.html"));
    }

    @Test
    @DisplayName("Nested tenant route '/tenant/dues' should forward to index.html")
    void testNestedTenantPathForwardsToSpa() throws Exception {
        mockMvc.perform(get("/tenant/dues"))
                .andExpect(status().isOk())
                .andExpect(view().name("forward:/index.html"));
    }

    @Test
    @DisplayName("Health endpoint '/api/health' returns 200 JSON and does not forward to index.html")
    void testHealthEndpointDoesNotForward() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UP"));
    }
}
