package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SaleRepository extends JpaRepository<Sale, Long> {

    List<Sale> findAllByOrderBySaleDateDescIdDesc();

    Optional<Sale> findByShareToken(String shareToken);

    @Query("SELECT s FROM Sale s WHERE s.shareToken IS NULL OR TRIM(s.shareToken) = ''")
    List<Sale> findMissingShareTokens();

    List<Sale> findTop8ByOrderBySaleDateDescIdDesc();

    List<Sale> findByCustomerIdOrderBySaleDateDescIdDesc(Long customerId);

    @Query("""
            SELECT DISTINCT s FROM Sale s
            JOIN FETCH s.customer c
            WHERE (:query IS NULL OR :query = ''
                   OR LOWER(s.billNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(c.mobile) LIKE LOWER(CONCAT('%', :query, '%')))
              AND (:pendingOnly = false OR s.pendingAmount > 0)
              AND (:fromDate IS NULL OR s.saleDate >= :fromDate)
              AND (:toDate IS NULL OR s.saleDate < :toDate)
              AND (:paymentMode IS NULL
                   OR s.paymentMode = :paymentMode
                   OR EXISTS (SELECT p FROM Payment p WHERE p.sale = s AND p.paymentMode = :paymentMode))
            ORDER BY s.saleDate DESC, s.id DESC
            """)
    List<Sale> search(
            @Param("query") String query,
            @Param("pendingOnly") boolean pendingOnly,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            @Param("paymentMode") PaymentMode paymentMode
    );

    @Query(
            value = """
                    SELECT DISTINCT s FROM Sale s
                    JOIN FETCH s.customer c
                    WHERE (:query IS NULL OR :query = ''
                           OR LOWER(s.billNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                           OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%'))
                           OR LOWER(c.mobile) LIKE LOWER(CONCAT('%', :query, '%')))
                      AND (:pendingOnly = false OR s.pendingAmount > 0)
                      AND (:fromDate IS NULL OR s.saleDate >= :fromDate)
                      AND (:toDate IS NULL OR s.saleDate < :toDate)
                      AND (:paymentMode IS NULL
                           OR s.paymentMode = :paymentMode
                           OR EXISTS (SELECT p FROM Payment p WHERE p.sale = s AND p.paymentMode = :paymentMode))
                    ORDER BY s.saleDate DESC, s.id DESC
                    """,
            countQuery = """
                    SELECT COUNT(DISTINCT s) FROM Sale s
                    JOIN s.customer c
                    WHERE (:query IS NULL OR :query = ''
                           OR LOWER(s.billNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                           OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%'))
                           OR LOWER(c.mobile) LIKE LOWER(CONCAT('%', :query, '%')))
                      AND (:pendingOnly = false OR s.pendingAmount > 0)
                      AND (:fromDate IS NULL OR s.saleDate >= :fromDate)
                      AND (:toDate IS NULL OR s.saleDate < :toDate)
                      AND (:paymentMode IS NULL
                           OR s.paymentMode = :paymentMode
                           OR EXISTS (SELECT p FROM Payment p WHERE p.sale = s AND p.paymentMode = :paymentMode))
                    """
    )
    Page<Sale> searchPaged(
            @Param("query") String query,
            @Param("pendingOnly") boolean pendingOnly,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            @Param("paymentMode") PaymentMode paymentMode,
            Pageable pageable
    );

    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.saleDate >= :from AND s.saleDate < :to")
    BigDecimal sumSalesBetween(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT COALESCE(SUM(s.pendingAmount), 0) FROM Sale s WHERE s.pendingAmount > 0")
    BigDecimal sumTotalPending();

    @Query("SELECT COALESCE(SUM(s.pendingAmount), 0) FROM Sale s WHERE s.customer.id = :customerId")
    BigDecimal sumPendingByCustomerId(@Param("customerId") Long customerId);

    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.customer.id = :customerId")
    BigDecimal sumTotalByCustomerId(@Param("customerId") Long customerId);

    long countByCustomerId(Long customerId);

    @Query("SELECT s.billNumber FROM Sale s WHERE s.billNumber LIKE CONCAT(:prefix, '%')")
    List<String> findBillNumbersByPrefix(@Param("prefix") String prefix);

    List<Sale> findBySaleDateGreaterThanEqualAndSaleDateLessThanOrderBySaleDateAsc(
            LocalDateTime from,
            LocalDateTime to
    );

    long countBySaleDateGreaterThanEqualAndSaleDateLessThan(LocalDateTime from, LocalDateTime to);
}
