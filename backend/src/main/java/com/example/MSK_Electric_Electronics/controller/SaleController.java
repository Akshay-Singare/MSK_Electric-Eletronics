package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.PaymentRequest;
import com.example.MSK_Electric_Electronics.dto.SaleRequest;
import com.example.MSK_Electric_Electronics.dto.SaleResponse;
import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import com.example.MSK_Electric_Electronics.service.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;

    @GetMapping
    public List<SaleResponse> getAll(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean pendingOnly,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) PaymentMode paymentMode
    ) {
        return saleService.getSales(query, pendingOnly, fromDate, toDate, paymentMode);
    }

    @GetMapping("/paged")
    public PageResponse<SaleResponse> getPaged(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean pendingOnly,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) PaymentMode paymentMode,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return saleService.getSalesPaged(query, pendingOnly, fromDate, toDate, paymentMode, page, size);
    }

    @PostMapping
    public ResponseEntity<SaleResponse> create(@RequestBody SaleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(saleService.createSale(request));
    }

    @PostMapping("/{id}/payments")
    public SaleResponse recordPayment(@PathVariable Long id, @RequestBody PaymentRequest request) {
        return saleService.recordPayment(id, request);
    }
}
