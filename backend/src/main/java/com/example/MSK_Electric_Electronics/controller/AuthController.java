package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.AdminProfileDto;
import com.example.MSK_Electric_Electronics.dto.ChangePasswordRequest;
import com.example.MSK_Electric_Electronics.dto.LoginRequest;
import com.example.MSK_Electric_Electronics.dto.LoginResponse;
import com.example.MSK_Electric_Electronics.dto.UpdateAdminProfileRequest;
import com.example.MSK_Electric_Electronics.dto.UpdateAdminProfileResponse;
import com.example.MSK_Electric_Electronics.service.AuthService;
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
    public LoginResponse login(@RequestBody LoginRequest request) {
        return authService.login(request);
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
    public ResponseEntity<Void> changePassword(
            Authentication authentication,
            @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(authentication, request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }
}
