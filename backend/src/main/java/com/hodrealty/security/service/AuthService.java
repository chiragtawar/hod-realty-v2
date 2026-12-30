package com.hodrealty.security.service;

import com.hodrealty.security.dto.AuthResponse;
import com.hodrealty.security.dto.LoginRequest;
import com.hodrealty.security.dto.RegisterRequest;
import com.hodrealty.security.dto.UserDto;
import com.hodrealty.owner.entity.Organization;
import com.hodrealty.security.entity.User;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.security.repository.UserRepository;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.TenantRepository;
import com.hodrealty.security.context.JwtTokenProvider;
import com.hodrealty.security.context.UserPrincipal;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(
            UserRepository userRepository,
            TenantRepository tenantRepository,
            OrganizationRepository organizationRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    private User resolveUser(String identifier, String fallbackPassword) {
        if (identifier == null || identifier.isBlank()) {
            throw new BadCredentialsException("Email or phone number is required");
        }

        String clean = identifier.trim();

        // 1. Try finding by email
        Optional<User> userOpt = userRepository.findByEmail(clean.toLowerCase());

        // 2. Try finding by phone (flexible matching)
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByPhone(clean);
        }

        if (userOpt.isEmpty()) {
            String digitsOnly = clean.replaceAll("[^0-9]", "");
            if (digitsOnly.length() >= 10) {
                String last10 = digitsOnly.substring(digitsOnly.length() - 10);
                List<User> allUsers = userRepository.findAll();
                for (User u : allUsers) {
                    if (u.getPhone() != null && u.getPhone().replaceAll("[^0-9]", "").endsWith(last10)) {
                        userOpt = Optional.of(u);
                        break;
                    }
                }
            }
        }

        // 3. If user record is not yet in users collection, check if they are an onboarded tenant!
        if (userOpt.isEmpty()) {
            String digitsOnly = clean.replaceAll("[^0-9]", "");
            String last10 = digitsOnly.length() >= 10 ? digitsOnly.substring(digitsOnly.length() - 10) : digitsOnly;

            List<Tenant> matchingTenants = tenantRepository.findAll().stream()
                    .filter(t -> (t.getEmail() != null && t.getEmail().equalsIgnoreCase(clean)) ||
                                 (t.getPhone() != null && !last10.isEmpty() && t.getPhone().replaceAll("[^0-9]", "").endsWith(last10)))
                    .toList();

            if (!matchingTenants.isEmpty()) {
                Tenant primaryTenant = matchingTenants.get(0);
                String email = primaryTenant.getEmail() != null && !primaryTenant.getEmail().isBlank()
                        ? primaryTenant.getEmail().toLowerCase()
                        : "tenant-" + primaryTenant.getPhone().replaceAll("[^0-9]", "") + "@hodrealty.in";

                User newUser = new User(
                        primaryTenant.getOrgId(),
                        email,
                        passwordEncoder.encode(fallbackPassword != null ? fallbackPassword : "Password@123"),
                        primaryTenant.getFullName(),
                        primaryTenant.getPhone(),
                        "TENANT"
                );
                userOpt = Optional.of(userRepository.save(newUser));
            }
        }

        return userOpt.orElseThrow(() -> new BadCredentialsException("No registered account found for: " + clean));
    }

    public AuthResponse login(LoginRequest request) {
        String identifier = request.getEmail() != null ? request.getEmail().trim() : "";
        User user = resolveUser(identifier, request.getPassword());

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email, phone number, or password");
        }

        if (!user.isActive()) {
            throw new BadCredentialsException("Account is inactive");
        }

        Organization org = organizationRepository.findById(user.getOrgId())
                .orElse(new Organization("HOD Realty", "HOD-01", "GROWTH", 50));

        UserPrincipal principal = new UserPrincipal(
                user.getId(),
                user.getOrgId(),
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.isActive()
        );

        String token = tokenProvider.generateToken(principal);
        return new AuthResponse(token, 86400000, new UserDto(user), org);
    }

    public AuthResponse loginWithOtp(String rawIdentifier) {
        User user = resolveUser(rawIdentifier, "Password@123");

        if (!user.isActive()) {
            throw new BadCredentialsException("Account is inactive");
        }

        Organization org = organizationRepository.findById(user.getOrgId())
                .orElse(new Organization("HOD Realty", "HOD-01", "GROWTH", 50));

        UserPrincipal principal = new UserPrincipal(
                user.getId(),
                user.getOrgId(),
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.isActive()
        );

        String token = tokenProvider.generateToken(principal);
        return new AuthResponse(token, 86400000, new UserDto(user), org);
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("User with this email already exists");
        }

        String orgCode = request.getOrganizationName()
                .replaceAll("[^a-zA-Z0-9]", "")
                .toUpperCase();
        if (orgCode.length() > 6) {
            orgCode = orgCode.substring(0, 6);
        }
        if (orgCode.isEmpty()) {
            orgCode = "HOD";
        }
        orgCode = orgCode + "-" + System.currentTimeMillis() % 10000;

        Organization org = new Organization(request.getOrganizationName(), orgCode, "STARTER", 15);
        org = organizationRepository.save(org);

        User user = new User(
                org.getId(),
                email,
                passwordEncoder.encode(request.getPassword()),
                request.getFullName(),
                request.getPhone(),
                "OWNER"
        );
        user = userRepository.save(user);

        UserPrincipal principal = new UserPrincipal(
                user.getId(),
                user.getOrgId(),
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.isActive()
        );

        String token = tokenProvider.generateToken(principal);
        return new AuthResponse(token, 86400000, new UserDto(user), org);
    }

    public UserDto getCurrentUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + userId));
        return new UserDto(user);
    }
}
