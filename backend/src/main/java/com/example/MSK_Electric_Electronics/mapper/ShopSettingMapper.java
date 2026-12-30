package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.ShopSettingDto;
import com.example.MSK_Electric_Electronics.entity.ShopSetting;
import org.springframework.stereotype.Component;

@Component
public class ShopSettingMapper {

    public ShopSettingDto toDto(ShopSetting setting) {
        return new ShopSettingDto(
                setting.getShopName(),
                setting.getShopNameMarathi(),
                setting.getOwnerName(),
                setting.getPhone(),
                setting.getAddress(),
                setting.getFooterMessageMarathi()
        );
    }
}
