package com.example.MSK_Electric_Electronics.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "admin_users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String username;

    /**
     * Must store a BCrypt hashed password (e.g. $2a$10$... or $2b$10$...).
     */
    @Column(nullable = false, length = 255)
    private String password;

    @Column(length = 120)
    private String fullName;

    @Column(length = 30)
    private String phone;

    @Column(length = 160)
    private String email;

    @Builder.Default
    @Column(nullable = false, length = 30)
    private String role = "ADMIN";

    @Builder.Default
    @Column(nullable = false)
    private Boolean active = true;

    @Builder.Default
    @Column(nullable = false, columnDefinition = "integer not null default 0")
    private Integer tokenVersion = 0;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.role == null || this.role.isBlank()) {
            this.role = "ADMIN";
        }
        if (this.active == null) {
            this.active = true;
        }
        if (this.tokenVersion == null) {
            this.tokenVersion = 0;
        }
    }
}
