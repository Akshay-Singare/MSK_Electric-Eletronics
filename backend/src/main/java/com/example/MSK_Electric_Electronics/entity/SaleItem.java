package com.example.MSK_Electric_Electronics.entity;

import com.example.MSK_Electric_Electronics.enums.StockShortageAction;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "sale_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaleItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sale_id", nullable = false)
    private Sale sale;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false, length = 160)
    private String productName;

    @Column(nullable = false, length = 30)
    private String unit;

    @Column(nullable = false, precision = 14, scale = 3)
    private BigDecimal quantity;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal unitPrice;

    @Column(precision = 14, scale = 2)
    private BigDecimal unitCost;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal lineTotal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private StockShortageAction shortageAction;

    @Column(nullable = false, precision = 14, scale = 3)
    private BigDecimal stockBefore;

    @Column(nullable = false, precision = 14, scale = 3)
    private BigDecimal stockAfter;

    @PrePersist
    void onCreate() {
        if (this.shortageAction == null) {
            this.shortageAction = StockShortageAction.NONE;
        }
    }
}
