package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    List<Customer> findAllByOrderByNameAsc();

    Optional<Customer> findFirstByMobile(String mobile);

    @Query("""
            SELECT c FROM Customer c
            WHERE :query IS NULL OR :query = ''
               OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(c.mobile) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(COALESCE(c.address, '')) LIKE LOWER(CONCAT('%', :query, '%'))
            ORDER BY c.name ASC
            """)
    List<Customer> search(@Param("query") String query);

    @Query("""
            SELECT c FROM Customer c
            WHERE (:query IS NULL OR :query = ''
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(c.mobile) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(COALESCE(c.address, '')) LIKE LOWER(CONCAT('%', :query, '%')))
              AND (:pendingOnly = false OR
                   EXISTS (SELECT s FROM Sale s WHERE s.customer = c AND s.pendingAmount > 0))
            ORDER BY c.name ASC
            """)
    Page<Customer> searchPaged(
            @Param("query") String query,
            @Param("pendingOnly") boolean pendingOnly,
            Pageable pageable
    );
}
