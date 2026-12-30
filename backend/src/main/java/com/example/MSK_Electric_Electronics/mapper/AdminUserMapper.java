package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.AdminProfileDto;
import com.example.MSK_Electric_Electronics.entity.AdminUser;
import org.springframework.stereotype.Component;

@Component
public class AdminUserMapper {

    public AdminProfileDto toProfileDto(AdminUser user) {
        return new AdminProfileDto(
                user.getId(),
                user.getUsername(),
                user.getRole(),
                user.getFullName(),
                user.getPhone(),
                user.getEmail()
        );
    }
}
