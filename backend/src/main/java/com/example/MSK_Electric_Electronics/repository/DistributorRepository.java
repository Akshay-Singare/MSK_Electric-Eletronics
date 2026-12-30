package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.Distributor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DistributorRepository extends JpaRepository<Distributor, Long> {

    List<Distributor> findByActiveTrueOrderByNameAsc();

    @Query("""
            SELECT d FROM Distributor d
            WHERE d.active = true
              AND (:query IS NULL OR :query = ''
                   OR LOWER(d.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(d.phone, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(d.address, '')) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY d.name ASC
            """)
    List<Distributor> searchActive(@Param("query") String query);

    @Query("""
            SELECT d FROM Distributor d
            WHERE d.active = true
              AND (:query IS NULL OR :query = ''
                   OR LOWER(d.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(d.phone, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(d.address, '')) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY d.name ASC
            """)
    List<Distributor> searchActiveLimited(@Param("query") String query, Pageable pageable);

    @Query("""
            SELECT d FROM Distributor d
            WHERE d.active = true
              AND (:query IS NULL OR :query = ''
                   OR LOWER(d.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(d.phone, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(d.address, '')) LIKE LOWER(CONCAT('%', :query, '%')))
              AND (:pendingOnly = false OR
                   (SELECT COALESCE(SUM(st.totalAmount), 0)
                    FROM StockTransaction st
                    WHERE st.distributor = d
                      AND st.type = com.example.MSK_Electric_Electronics.enums.StockTransactionType.PURCHASE_IN)
                   >
                   (SELECT COALESCE(SUM(dp.amount), 0)
                    FROM DistributorPayment dp
                    WHERE dp.distributor = d))
            ORDER BY d.name ASC
            """)
    Page<Distributor> searchActivePaged(
            @Param("query") String query,
            @Param("pendingOnly") boolean pendingOnly,
            Pageable pageable
    );
}
