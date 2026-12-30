package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.ShopSettingDto;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import org.springframework.stereotype.Component;

@Component
public class ShopSettingValidator {

    public void validate(ShopSettingDto dto) {
        String shopName = dto != null ? StringUtils.trimToNull(dto.shopName()) : null;
        if (shopName == null || shopName.length() < 2) {
            throw new BadRequestException("Shop name must be at least 2 characters");
        }
        if (shopName.length() > 160) {
            throw new BadRequestException("Shop name cannot exceed 160 characters");
        }
        String phoneText = StringUtils.trimToNull(dto.phone());
        if (phoneText != null) {
            for (String part : phoneText.split(",")) {
                String digits = StringUtils.normalizeDigits(part);
                if (digits.length() != 10) {
                    throw new BadRequestException("Each shop contact number must be 10 digits");
                }
            }
        }
        if (dto.address() != null && dto.address().trim().length() > 300) {
            throw new BadRequestException("Address cannot exceed 300 characters");
        }
        if (dto.footerMessageMarathi() != null && dto.footerMessageMarathi().trim().length() > 400) {
            throw new BadRequestException("Footer message cannot exceed 400 characters");
        }
    }
}
