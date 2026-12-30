package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActiveTrueOrderByNameAsc();

    @Query("""
            SELECT p FROM Product p
            LEFT JOIN p.category c
            WHERE p.active = true
              AND (:categoryId IS NULL OR c.id = :categoryId)
              AND (:query IS NULL OR :query = ''
                   OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(p.brand, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(c.name, '')) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY p.name ASC
            """)
    List<Product> searchActive(@Param("query") String query, @Param("categoryId") Long categoryId);

    @Query("""
            SELECT p FROM Product p
            LEFT JOIN p.category c
            WHERE p.active = true
              AND (:categoryId IS NULL OR c.id = :categoryId)
              AND (:query IS NULL OR :query = ''
                   OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(p.brand, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(c.name, '')) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY p.name ASC
            """)
    List<Product> searchActiveLimited(
            @Param("query") String query,
            @Param("categoryId") Long categoryId,
            Pageable pageable
    );

    @Query("""
            SELECT p FROM Product p
            LEFT JOIN p.category c
            WHERE p.active = true
              AND (:categoryId IS NULL OR c.id = :categoryId)
              AND (:query IS NULL OR :query = ''
                   OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(p.brand, '')) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(c.name, '')) LIKE LOWER(CONCAT('%', :query, '%')))
              AND (:stockStatus IS NULL OR :stockStatus = ''
                   OR (:stockStatus = 'IN_STOCK' AND p.stockQty > p.lowStockThreshold)
                   OR (:stockStatus = 'LOW' AND p.stockQty > 0 AND p.stockQty <= p.lowStockThreshold)
                   OR (:stockStatus = 'OUT' AND p.stockQty <= 0))
            ORDER BY p.name ASC
            """)
    Page<Product> searchActivePaged(
            @Param("query") String query,
            @Param("categoryId") Long categoryId,
            @Param("stockStatus") String stockStatus,
            Pageable pageable
    );

    List<Product> findByActiveTrueAndIdIn(List<Long> ids);

    long countByActiveTrueAndCategoryId(Long categoryId);

    @Query("""
            SELECT p FROM Product p
            WHERE p.active = true AND p.stockQty <= p.lowStockThreshold
            ORDER BY p.stockQty ASC, p.name ASC
            """)
    List<Product> findLowOrOutOfStock();
}
