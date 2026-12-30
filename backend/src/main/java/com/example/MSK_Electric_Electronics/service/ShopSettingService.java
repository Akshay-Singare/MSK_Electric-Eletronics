package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.ShopSettingDto;
import com.example.MSK_Electric_Electronics.entity.ShopSetting;
import com.example.MSK_Electric_Electronics.mapper.ShopSettingMapper;
import com.example.MSK_Electric_Electronics.repository.ShopSettingRepository;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.ShopSettingValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ShopSettingService {

    private static final Long SINGLETON_ID = 1L;

    private final ShopSettingRepository repository;
    private final ShopSettingMapper mapper;
    private final ShopSettingValidator validator;

    @Transactional(readOnly = true)
    public ShopSettingDto getSettings() {
        ShopSetting setting = repository.findById(SINGLETON_ID).orElseGet(this::defaultSetting);
        return mapper.toDto(setting);
    }

    @Transactional
    public ShopSettingDto updateSettings(ShopSettingDto dto) {
        validator.validate(dto);
        ShopSetting setting = repository.findById(SINGLETON_ID).orElseGet(this::defaultSetting);
        setting.setShopName(dto.shopName().trim());
        setting.setShopNameMarathi(StringUtils.trimToNull(dto.shopNameMarathi()));
        setting.setOwnerName(StringUtils.trimToNull(dto.ownerName()));
        setting.setPhone(StringUtils.trimToNull(dto.phone()));
        setting.setAddress(StringUtils.trimToNull(dto.address()));
        setting.setFooterMessageMarathi(StringUtils.trimToNull(dto.footerMessageMarathi()));
        return mapper.toDto(repository.save(setting));
    }

    private ShopSetting defaultSetting() {
        return ShopSetting.builder()
                .id(SINGLETON_ID)
                .shopName("MSK Electric & Electronics")
                .shopNameMarathi("एम.एस.के. इलेक्ट्रिक अँड इलेक्ट्रॉनिक्स")
                .ownerName("")
                .phone("9689877848, 8956254047")
                .address("श्री छत्रपती शिवाजी महाराज चौक लोणंद गोराड हॉस्पिटल समोर")
                .footerMessageMarathi("आमच्याकडून खरेदी केल्याबद्दल मनःपूर्वक धन्यवाद! पुन्हा नक्की भेट द्या.")
                .build();
    }
}
