package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.ShopSettingDto;
import com.example.MSK_Electric_Electronics.service.ShopSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class ShopSettingController {

    private final ShopSettingService shopSettingService;

    @GetMapping
    public ShopSettingDto getSettings() {
        return shopSettingService.getSettings();
    }

    @PutMapping
    public ShopSettingDto updateSettings(@RequestBody ShopSettingDto dto) {
        return shopSettingService.updateSettings(dto);
    }
}
