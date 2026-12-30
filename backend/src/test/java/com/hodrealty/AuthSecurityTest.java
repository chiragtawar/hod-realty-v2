package com.hodrealty;

import com.hodrealty.security.context.JwtTokenProvider;
import com.hodrealty.security.context.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AuthSecurityTest {

    private JwtTokenProvider tokenProvider;
    private final String secret = "dGVzdC1zZWN1cml0eS1zZWNyZXQta2V5LWZvci1ob2QtcmVhbHR5LXNhYXMtcHJvZHVjdGlvbi0yMDI2";

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider(secret, 3600000, "hod-realty-test");
    }

    @Test
    @DisplayName("Should generate valid JWT token with user claims and verify claims")
    void testGenerateAndValidateToken() {
        UserPrincipal principal = new UserPrincipal(
                "usr-001",
                "org-001",
                "vikram@hodrealty.in",
                "hashedpassword",
                "OWNER",
                true
        );

        String token = tokenProvider.generateToken(principal);
        assertNotNull(token);
        assertTrue(tokenProvider.validateToken(token));

        assertEquals("usr-001", tokenProvider.getUserIdFromToken(token));
        assertEquals("org-001", tokenProvider.getOrgIdFromToken(token));
        assertEquals("vikram@hodrealty.in", tokenProvider.getEmailFromToken(token));
        assertEquals("OWNER", tokenProvider.getRoleFromToken(token));
    }

    @Test
    @DisplayName("Should reject tampered or corrupted JWT token")
    void testRejectCorruptedToken() {
        assertFalse(tokenProvider.validateToken("invalid.jwt.token"));
        assertFalse(tokenProvider.validateToken(""));
        assertFalse(tokenProvider.validateToken(null));
    }

    @Test
    @DisplayName("Should reject token signed with different key")
    void testRejectTokenSignedWithDifferentKey() {
        JwtTokenProvider otherProvider = new JwtTokenProvider(
                "YW5vdGhlci1zZWNyZXQta2V5LWZvci10ZXN0aW5nLXZhbGlkYXRpb24tcHJvdGVjdGlvbi0yMDI2",
                3600000,
                "other-issuer"
        );

        UserPrincipal principal = new UserPrincipal("usr-99", "org-99", "hacker@test.com", "pass", "OWNER", true);
        String foreignToken = otherProvider.generateToken(principal);

        assertFalse(tokenProvider.validateToken(foreignToken));
    }
}
