package com.example.MSK_Electric_Electronics.entity;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "distributor_payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DistributorPayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "distributor_id", nullable = false)
    private Distributor distributor;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PaymentMode paymentMode;

    @Column(nullable = false)
    private LocalDateTime paidAt;

    @Column(length = 80)
    private String referenceNo;

    @Column(length = 260)
    private String note;

    @PrePersist
    void onCreate() {
        if (this.paidAt == null) {
            this.paidAt = LocalDateTime.now();
        }
        if (this.paymentMode == null) {
            this.paymentMode = PaymentMode.CASH;
        }
    }
}
