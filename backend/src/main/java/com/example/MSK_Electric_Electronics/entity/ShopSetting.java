package com.example.MSK_Electric_Electronics.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "shop_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShopSetting {

    @Id
    private Long id;

    @Column(nullable = false, length = 160)
    private String shopName;

    @Column(length = 160)
    private String shopNameMarathi;

    @Column(length = 120)
    private String ownerName;

    @Column(length = 60)
    private String phone;

    @Column(length = 300)
    private String address;

    @Column(length = 400)
    private String footerMessageMarathi;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    void onSave() {
        if (this.id == null) {
            this.id = 1L;
        }
        this.updatedAt = LocalDateTime.now();
    }
}
