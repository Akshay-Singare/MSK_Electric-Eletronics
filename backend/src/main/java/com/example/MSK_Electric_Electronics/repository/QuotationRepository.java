package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.Quotation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {

    List<Quotation> findAllByOrderByQuotationDateDescIdDesc();

    Optional<Quotation> findByShareToken(String shareToken);

    @Query("SELECT q FROM Quotation q WHERE q.shareToken IS NULL OR TRIM(q.shareToken) = ''")
    List<Quotation> findMissingShareTokens();

    @Query("""
            SELECT q FROM Quotation q
            WHERE LOWER(q.quotationNumber) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(q.customerName) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(q.customerMobile) LIKE LOWER(CONCAT('%', :query, '%'))
            ORDER BY q.quotationDate DESC, q.id DESC
            """)
    List<Quotation> search(@Param("query") String query);

    @Query("""
            SELECT q FROM Quotation q
            WHERE (:query IS NULL OR :query = ''
                   OR LOWER(q.quotationNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(q.customerName) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(q.customerMobile) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY q.quotationDate DESC, q.id DESC
            """)
    Page<Quotation> searchPaged(@Param("query") String query, Pageable pageable);

    @Query("SELECT q.quotationNumber FROM Quotation q WHERE q.quotationNumber LIKE CONCAT(:prefix, '%')")
    List<String> findQuotationNumbersByPrefix(@Param("prefix") String prefix);
}
