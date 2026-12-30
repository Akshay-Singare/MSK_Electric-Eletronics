package com.example.MSK_Electric_Electronics.config;

import com.example.MSK_Electric_Electronics.entity.Quotation;
import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.repository.QuotationRepository;
import com.example.MSK_Electric_Electronics.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Ensures older sales and quotations created before shareToken existed
 * receive a unique public share token on startup so WhatsApp PDF links always work.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ShareTokenBackfillConfig implements ApplicationRunner {

    private final SaleRepository saleRepository;
    private final QuotationRepository quotationRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<Sale> salesWithoutToken = saleRepository.findMissingShareTokens();
        if (!salesWithoutToken.isEmpty()) {
            salesWithoutToken.forEach(s -> s.setShareToken(newToken()));
            saleRepository.saveAll(salesWithoutToken);
        }

        List<Quotation> quotationsWithoutToken = quotationRepository.findMissingShareTokens();
        if (!quotationsWithoutToken.isEmpty()) {
            quotationsWithoutToken.forEach(q -> q.setShareToken(newToken()));
            quotationRepository.saveAll(quotationsWithoutToken);
        }

        if (!salesWithoutToken.isEmpty() || !quotationsWithoutToken.isEmpty()) {
            log.info("Backfilled share tokens for {} sales and {} quotations",
                    salesWithoutToken.size(), quotationsWithoutToken.size());
        }
    }

    private String newToken() {
        return UUID.randomUUID().toString().replace("-", "");
    }
}
