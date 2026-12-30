package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.AdminProfileDto;
import com.example.MSK_Electric_Electronics.dto.ChangePasswordRequest;
import com.example.MSK_Electric_Electronics.dto.ChangePasswordResponse;
import com.example.MSK_Electric_Electronics.dto.LoginRequest;
import com.example.MSK_Electric_Electronics.dto.LoginResponse;
import com.example.MSK_Electric_Electronics.dto.UpdateAdminProfileRequest;
import com.example.MSK_Electric_Electronics.dto.UpdateAdminProfileResponse;
import com.example.MSK_Electric_Electronics.entity.AdminUser;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.exception.TooManyRequestsException;
import com.example.MSK_Electric_Electronics.exception.UnauthorizedException;
import com.example.MSK_Electric_Electronics.mapper.AdminUserMapper;
import com.example.MSK_Electric_Electronics.repository.AdminUserRepository;
import com.example.MSK_Electric_Electronics.security.JwtService;
import com.example.MSK_Electric_Electronics.security.LoginRateLimiter;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.AuthValidator;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String INVALID_CREDENTIALS_MSG =
            "Invalid username or password (चुकीचे युजरनेम किंवा पासवर्ड)";

    private final AdminUserRepository adminUserRepository;
    private final AdminUserMapper adminUserMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginRateLimiter loginRateLimiter;
    private final AuthValidator authValidator;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request, HttpServletRequest httpRequest) {
        String username = request != null ? StringUtils.trimToNull(request.username()) : null;
        String rawPassword = request != null ? request.password() : null;

        if (username == null || rawPassword == null || rawPassword.isEmpty()) {
            throw new UnauthorizedException("Username and password are required");
        }

        String rateLimitKey = loginRateLimiter.buildKey(httpRequest, username);
        if (loginRateLimiter.isBlocked(rateLimitKey)) {
            throw new TooManyRequestsException(
                    "Too many failed login attempts. Please wait 15 minutes and try again."
            );
        }

        AdminUser user = adminUserRepository.findByUsernameAndActiveTrue(username)
                .orElse(null);

        if (user == null || !passwordEncoder.matches(rawPassword, user.getPassword())) {
            loginRateLimiter.recordFailure(rateLimitKey);
            throw new UnauthorizedException(INVALID_CREDENTIALS_MSG);
        }

        loginRateLimiter.reset(rateLimitKey);
        return new LoginResponse(jwtService.generateToken(user), user.getUsername(), user.getRole());
    }

    @Transactional(readOnly = true)
    public AdminProfileDto getCurrentProfile(Authentication authentication) {
        return adminUserMapper.toProfileDto(requireActiveAdmin(authentication));
    }

    @Transactional
    public UpdateAdminProfileResponse updateProfile(
            Authentication authentication,
            UpdateAdminProfileRequest request
    ) {
        AdminUser user = requireActiveAdmin(authentication);
        String newUsername = authValidator.validateProfileUpdate(request);

        boolean usernameChanged = !user.getUsername().equalsIgnoreCase(newUsername);
        if (usernameChanged) {
            adminUserRepository.findByUsernameIgnoreCase(newUsername)
                    .filter(existing -> !existing.getId().equals(user.getId()))
                    .ifPresent(existing -> {
                        throw new BadRequestException("Username is already taken: " + newUsername);
                    });
            user.setUsername(newUsername);
        }

        user.setFullName(StringUtils.trimToNull(request.fullName()));
        user.setPhone(StringUtils.trimToNull(StringUtils.normalizeDigits(request.phone())));
        user.setEmail(StringUtils.trimToNull(request.email()));

        AdminUser saved = adminUserRepository.save(user);
        String freshToken = usernameChanged ? jwtService.generateToken(saved) : null;
        return new UpdateAdminProfileResponse(adminUserMapper.toProfileDto(saved), freshToken);
    }

    @Transactional
    public ChangePasswordResponse changePassword(Authentication authentication, ChangePasswordRequest request) {
        AdminUser user = requireActiveAdmin(authentication);
        authValidator.validatePasswordChange(request);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect (सध्याचा पासवर्ड चुकीचा आहे)");
        }

        int currentVersion = user.getTokenVersion() != null ? user.getTokenVersion() : 0;
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setTokenVersion(currentVersion + 1);
        AdminUser saved = adminUserRepository.save(user);

        return new ChangePasswordResponse(jwtService.generateToken(saved));
    }

    private AdminUser requireActiveAdmin(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("Please login first");
        }
        return adminUserRepository.findByUsernameAndActiveTrue(authentication.getName())
                .orElseThrow(() -> new UnauthorizedException("Admin account not found or inactive"));
    }
}
