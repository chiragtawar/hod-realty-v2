package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.entity.User;
import com.hodrealty.security.repository.UserRepository;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/owner/team")
@Tag(name = "Owner - Team", description = "Manage property managers, caretakers, accountants, and owners")
public class TeamController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public TeamController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public static class CreateTeamMemberRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;
        @NotBlank(message = "Email address is required")
        private String email;
        private String phone;
        private String role = "MANAGER";
        private List<String> permissions;
        private boolean active = true;
        private String initialPassword;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public List<String> getPermissions() { return permissions; }
        public void setPermissions(List<String> permissions) { this.permissions = permissions; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public String getInitialPassword() { return initialPassword; }
        public void setInitialPassword(String initialPassword) { this.initialPassword = initialPassword; }
    }

    public static class ResetPasswordRequest {
        @NotBlank(message = "New password is required")
        private String newPassword;
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }

    public static class StatusUpdateRequest {
        private boolean active;
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    @GetMapping
    @Operation(summary = "List staff and team members for organization")
    public ResponseEntity<ApiResponse<List<User>>> getTeam(@AuthenticationPrincipal UserPrincipal principal) {
        List<User> users = userRepository.findByOrgId(principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(users));
    }

    @PostMapping({"/invite", "/members"})
    @PreAuthorize("hasAnyRole('OWNER', 'MANAGER')")
    @Operation(summary = "Create team member with role, permissions, and login credentials")
    public ResponseEntity<ApiResponse<User>> createTeamMember(
            @RequestBody CreateTeamMemberRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();

        if (userRepository.findByEmail(req.getEmail().toLowerCase()).isPresent()) {
            throw new IllegalArgumentException("User with email " + req.getEmail() + " already exists");
        }

        String rawPassword = (req.getInitialPassword() != null && !req.getInitialPassword().isBlank())
                ? req.getInitialPassword().trim()
                : "Password@123";

        String role = req.getRole() != null ? req.getRole().toUpperCase() : "MANAGER";
        if ("OWNER".equalsIgnoreCase(role) && !"OWNER".equalsIgnoreCase(principal.getRole())) {
            throw new SecurityException("Only owners can grant the OWNER role.");
        }

        User user = new User(
                orgId,
                req.getEmail().toLowerCase().trim(),
                passwordEncoder.encode(rawPassword),
                req.getFullName().trim(),
                req.getPhone(),
                role
        );
        user.setActive(req.isActive());
        if (req.getPermissions() != null) {
            user.setPermissions(req.getPermissions());
        }

        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Team member account created successfully", saved));
    }

    @PutMapping("/members/{id}/password")
    @PreAuthorize("hasAnyRole('OWNER', 'MANAGER')")
    @Operation(summary = "Reset login password for a team member")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @PathVariable String id,
            @RequestBody ResetPasswordRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();
        User user = userRepository.findById(id)
                .filter(u -> orgId.equals(u.getOrgId()))
                .orElseThrow(() -> new NoSuchElementException("Team member not found with id: " + id));

        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword().trim()));
        user.setMustChangePassword(true);
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok("Password successfully reset", null));
    }

    @PutMapping("/members/{id}/status")
    @PreAuthorize("hasAnyRole('OWNER', 'MANAGER')")
    @Operation(summary = "Toggle active login status for a team member")
    public ResponseEntity<ApiResponse<User>> updateStatus(
            @PathVariable String id,
            @RequestBody StatusUpdateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();
        User user = userRepository.findById(id)
                .filter(u -> orgId.equals(u.getOrgId()))
                .orElseThrow(() -> new NoSuchElementException("Team member not found with id: " + id));

        if (principal.getId().equals(user.getId()) && !req.isActive()) {
            throw new IllegalArgumentException("You cannot deactivate your own account.");
        }

        user.setActive(req.isActive());
        User saved = userRepository.save(user);

        String msg = user.isActive() ? "Account activated successfully" : "Account deactivated";
        return ResponseEntity.ok(ApiResponse.ok(msg, saved));
    }

    @DeleteMapping("/members/{id}")
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Delete a team member")
    public ResponseEntity<ApiResponse<Void>> deleteMember(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();
        User user = userRepository.findById(id)
                .filter(u -> orgId.equals(u.getOrgId()))
                .orElseThrow(() -> new NoSuchElementException("Team member not found with id: " + id));

        if (principal.getId().equals(user.getId())) {
            throw new IllegalArgumentException("You cannot delete your own account.");
        }

        userRepository.delete(user);
        return ResponseEntity.ok(ApiResponse.ok("Team member removed successfully", null));
    }
}
