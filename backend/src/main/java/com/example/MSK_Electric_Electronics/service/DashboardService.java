package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.DashboardResponse;
import com.example.MSK_Electric_Electronics.dto.ProductDto;
import com.example.MSK_Electric_Electronics.dto.SaleResponse;
import com.example.MSK_Electric_Electronics.entity.Product;
import com.example.MSK_Electric_Electronics.enums.StockTransactionType;
import com.example.MSK_Electric_Electronics.mapper.ProductMapper;
import com.example.MSK_Electric_Electronics.mapper.SaleMapper;
import com.example.MSK_Electric_Electronics.repository.CustomerRepository;
import com.example.MSK_Electric_Electronics.repository.ProductRepository;
import com.example.MSK_Electric_Electronics.repository.SaleRepository;
import com.example.MSK_Electric_Electronics.repository.StockTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final StockTransactionRepository stockTransactionRepository;
    private final ProductMapper productMapper;
    private final SaleMapper saleMapper;

    @Transactional(readOnly = true)
    public DashboardResponse getSummary() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        BigDecimal todaySales = saleRepository.sumSalesBetween(startOfDay, endOfDay);
        long todayBillCount = saleRepository.countBySaleDateGreaterThanEqualAndSaleDateLessThan(startOfDay, endOfDay);
        BigDecimal todayStockExpense = stockTransactionRepository.sumTotalAmountByTypeBetween(
                StockTransactionType.PURCHASE_IN, startOfDay, endOfDay
        );
        BigDecimal totalStockExpense = stockTransactionRepository.sumTotalAmountByType(StockTransactionType.PURCHASE_IN);
        BigDecimal totalPending = saleRepository.sumTotalPending();

        List<Product> allProducts = productRepository.findByActiveTrueOrderByNameAsc();
        BigDecimal inventoryValue = BigDecimal.ZERO;
        long negativeCount = 0;
        for (Product p : allProducts) {
            if (p.getStockQty().compareTo(BigDecimal.ZERO) > 0) {
                inventoryValue = inventoryValue.add(p.getStockQty().multiply(p.getPurchasePrice()));
            }
            if (p.getStockQty().compareTo(BigDecimal.ZERO) < 0) {
                negativeCount++;
            }
        }

        List<Product> allLowStock = productRepository.findLowOrOutOfStock();
        List<ProductDto> lowStockProducts = allLowStock.stream()
                .limit(10)
                .map(productMapper::toDto)
                .toList();

        List<SaleResponse> recentSales = saleRepository.findTop8ByOrderBySaleDateDescIdDesc().stream()
                .map(saleMapper::toResponse)
                .toList();

        return new DashboardResponse(
                todaySales.setScale(2, RoundingMode.HALF_UP),
                todayBillCount,
                todayStockExpense.setScale(2, RoundingMode.HALF_UP),
                totalStockExpense.setScale(2, RoundingMode.HALF_UP),
                inventoryValue.setScale(2, RoundingMode.HALF_UP),
                totalPending.setScale(2, RoundingMode.HALF_UP),
                allProducts.size(),
                customerRepository.count(),
                allLowStock.size(),
                negativeCount,
                lowStockProducts,
                recentSales
        );
    }
}
