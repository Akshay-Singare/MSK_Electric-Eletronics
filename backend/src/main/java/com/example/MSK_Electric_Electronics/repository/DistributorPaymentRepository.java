package com.example.MSK_Electric_Electronics.repository;

import com.example.MSK_Electric_Electronics.entity.DistributorPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface DistributorPaymentRepository extends JpaRepository<DistributorPayment, Long> {

    List<DistributorPayment> findByDistributorIdOrderByPaidAtDescIdDesc(Long distributorId);

    @Query("SELECT COALESCE(SUM(dp.amount), 0) FROM DistributorPayment dp WHERE dp.distributor.id = :distributorId")
    BigDecimal sumAmountByDistributorId(@Param("distributorId") Long distributorId);
}
