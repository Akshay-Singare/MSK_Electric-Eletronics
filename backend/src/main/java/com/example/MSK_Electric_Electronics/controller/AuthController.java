package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.AdminProfileDto;
import com.example.MSK_Electric_Electronics.dto.ChangePasswordRequest;
import com.example.MSK_Electric_Electronics.dto.ChangePasswordResponse;
import com.example.MSK_Electric_Electronics.dto.LoginRequest;
import com.example.MSK_Electric_Electronics.dto.LoginResponse;
import com.example.MSK_Electric_Electronics.dto.UpdateAdminProfileRequest;
import com.example.MSK_Electric_Electronics.dto.UpdateAdminProfileResponse;
import com.example.MSK_Electric_Electronics.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        return authService.login(request, httpRequest);
    }

    @GetMapping("/me")
    public AdminProfileDto me(Authentication authentication) {
        return authService.getCurrentProfile(authentication);
    }

    @PutMapping("/profile")
    public UpdateAdminProfileResponse updateProfile(
            Authentication authentication,
            @RequestBody UpdateAdminProfileRequest request
    ) {
        return authService.updateProfile(authentication, request);
    }

    @PutMapping("/change-password")
    public ChangePasswordResponse changePassword(
            Authentication authentication,
            @RequestBody ChangePasswordRequest request
    ) {
        return authService.changePassword(authentication, request);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }
}
