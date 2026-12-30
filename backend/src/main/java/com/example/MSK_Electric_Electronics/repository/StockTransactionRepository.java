package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.StockTransaction;
import com.example.MSK_Electric_Electronics.enums.StockTransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {

    List<StockTransaction> findTop100ByOrderByTransactionDateDescIdDesc();

    List<StockTransaction> findByProductIdOrderByTransactionDateDescIdDesc(Long productId);

    List<StockTransaction> findByTypeOrderByTransactionDateDescIdDesc(StockTransactionType type);

    @Query("""
            SELECT st FROM StockTransaction st
            WHERE (:productId IS NULL OR st.product.id = :productId)
              AND (:type IS NULL OR st.type = :type)
            ORDER BY st.transactionDate DESC, st.id DESC
            """)
    Page<StockTransaction> findPaged(
            @Param("productId") Long productId,
            @Param("type") StockTransactionType type,
            Pageable pageable
    );

    List<StockTransaction> findByDistributorIdAndTypeOrderByTransactionDateDescIdDesc(
            Long distributorId,
            StockTransactionType type
    );

    long countByDistributorIdAndType(Long distributorId, StockTransactionType type);

    @Query("""
            SELECT COALESCE(SUM(st.totalAmount), 0)
            FROM StockTransaction st
            WHERE st.distributor.id = :distributorId AND st.type = :type
            """)
    BigDecimal sumTotalAmountByDistributorIdAndType(
            @Param("distributorId") Long distributorId,
            @Param("type") StockTransactionType type
    );

    List<StockTransaction> findByTypeAndTransactionDateGreaterThanEqualAndTransactionDateLessThanOrderByTransactionDateAsc(
            StockTransactionType type,
            LocalDateTime from,
            LocalDateTime to
    );

    @Query("SELECT COALESCE(SUM(st.totalAmount), 0) FROM StockTransaction st WHERE st.type = :type")
    BigDecimal sumTotalAmountByType(@Param("type") StockTransactionType type);

    @Query("""
            SELECT COALESCE(SUM(st.totalAmount), 0)
            FROM StockTransaction st
            WHERE st.type = :type AND st.transactionDate >= :from AND st.transactionDate < :to
            """)
    BigDecimal sumTotalAmountByTypeBetween(
            @Param("type") StockTransactionType type,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
    );
}
