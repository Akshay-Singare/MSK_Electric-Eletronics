package com.example.MSK_Electric_Electronics.security;

import com.example.MSK_Electric_Electronics.entity.AdminUser;
import com.example.MSK_Electric_Electronics.repository.AdminUserRepository;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final AdminUserRepository adminUserRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            if (!token.isEmpty() && SecurityContextHolder.getContext().getAuthentication() == null) {
                try {
                    Claims claims = jwtService.parseValidClaims(token);
                    String username = claims.getSubject();
                    Integer tokenVersionClaim = claims.get(JwtService.CLAIM_TOKEN_VERSION, Integer.class);

                    if (username != null && !username.isBlank()) {
                        Optional<AdminUser> userOpt = adminUserRepository.findByUsernameAndActiveTrue(username);
                        if (userOpt.isPresent()) {
                            AdminUser user = userOpt.get();
                            int currentVersion = user.getTokenVersion() != null ? user.getTokenVersion() : 0;
                            int claimVersion = tokenVersionClaim != null ? tokenVersionClaim : 0;
                            String dbRole = user.getRole();

                            // Fail closed: require matching tokenVersion (revoked on password change)
                            // and a non-blank role from DB (never trust client-supplied/missing role).
                            if (claimVersion == currentVersion && dbRole != null && !dbRole.isBlank()) {
                                String authority = "ROLE_" + dbRole.trim().toUpperCase();
                                UsernamePasswordAuthenticationToken authentication =
                                        new UsernamePasswordAuthenticationToken(
                                                user.getUsername(),
                                                null,
                                                List.of(new SimpleGrantedAuthority(authority))
                                        );
                                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                                SecurityContextHolder.getContext().setAuthentication(authentication);
                            }
                        }
                    }
                } catch (Exception ex) {
                    SecurityContextHolder.clearContext();
                }
            }
        }

        filterChain.doFilter(request, response);
    }
}
