package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.AdminUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {

    Optional<AdminUser> findByUsernameAndActiveTrue(String username);

    Optional<AdminUser> findByUsernameIgnoreCase(String username);
}
