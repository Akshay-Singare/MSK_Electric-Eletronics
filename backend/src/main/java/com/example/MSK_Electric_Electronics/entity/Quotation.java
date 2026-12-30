package com.example.MSK_Electric_Electronics.entity;

import com.example.MSK_Electric_Electronics.enums.QuotationStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "quotations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Quotation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String quotationNumber;

    @Column(nullable = false, length = 140)
    private String customerName;

    @Column(nullable = false, length = 20)
    private String customerMobile;

    @Column(length = 260)
    private String customerAddress;

    @Column(nullable = false)
    private LocalDateTime quotationDate;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(nullable = false, length = 20)
    private QuotationStatus status = QuotationStatus.OPEN;

    @Column(length = 40)
    private String convertedBillNumber;

    @Column(length = 400)
    private String notes;

    @Column(unique = true, length = 40)
    private String shareToken;

    @OneToMany(mappedBy = "quotation", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<QuotationItem> items = new ArrayList<>();

    @PrePersist
    void onCreate() {
        if (this.quotationDate == null) {
            this.quotationDate = LocalDateTime.now();
        }
        if (this.status == null) {
            this.status = QuotationStatus.OPEN;
        }
        if (this.totalAmount == null) {
            this.totalAmount = BigDecimal.ZERO;
        }
        if (this.shareToken == null || this.shareToken.isBlank()) {
            this.shareToken = UUID.randomUUID().toString().replace("-", "");
        }
    }

    public void addItem(QuotationItem item) {
        items.add(item);
        item.setQuotation(this);
    }
}
