package com.hodrealty.security.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.dto.*;
import com.hodrealty.security.service.AuthService;
import com.hodrealty.security.service.OtpService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@Tag(name = "Authentication & System", description = "Endpoints for user login, OTP authentication, registration, and session info")
public class AuthController {

    private final AuthService authService;
    private final OtpService otpService;

    public AuthController(AuthService authService, OtpService otpService) {
        this.authService = authService;
        this.otpService = otpService;
    }

    @PostMapping("/auth/login")
    @Operation(summary = "User login with email/phone and password")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/auth/otp/send")
    @Operation(summary = "Send a 6-digit OTP to registered mobile or email")
    public ResponseEntity<ApiResponse<OtpService.OtpSendResult>> sendOtp(@Valid @RequestBody OtpDto.SendRequest request) {
        OtpService.OtpSendResult result = otpService.generateAndSendOtp(request.getIdentifier());
        if (!result.isSuccess()) {
            return ResponseEntity.badRequest().body(ApiResponse.error(result.getMessage()));
        }
        return ResponseEntity.ok(ApiResponse.ok(result.getMessage(), result));
    }

    @PostMapping("/auth/otp/verify")
    @Operation(summary = "Verify OTP and authenticate user session")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyOtp(@Valid @RequestBody OtpDto.VerifyRequest request) {
        boolean valid = otpService.verifyOtp(request.getIdentifier(), request.getOtp());
        if (!valid) {
            throw new BadCredentialsException("Invalid, expired, or already used OTP. Please request a new code.");
        }
        AuthResponse response = authService.loginWithOtp(request.getIdentifier());
        return ResponseEntity.ok(ApiResponse.ok("OTP verification successful", response));
    }

    @PostMapping("/auth/register")
    @Operation(summary = "Register a new landlord organization and owner user")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(ApiResponse.ok("Registration successful", response));
    }

    @GetMapping("/auth/me")
    @Operation(summary = "Get current authenticated user profile")
    public ResponseEntity<ApiResponse<UserDto>> getCurrentUser(@AuthenticationPrincipal UserPrincipal principal) {
        UserDto user = authService.getCurrentUser(principal.getId());
        return ResponseEntity.ok(ApiResponse.ok(user));
    }

    @GetMapping("/health")
    @Operation(summary = "Check backend API health")
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of("status", "UP", "service", "hod-realty-backend")));
    }
}
