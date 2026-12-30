package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.DistributorDto;
import com.example.MSK_Electric_Electronics.dto.DistributorLedgerResponse;
import com.example.MSK_Electric_Electronics.dto.DistributorPaymentDto;
import com.example.MSK_Electric_Electronics.dto.DistributorPaymentRequest;
import com.example.MSK_Electric_Electronics.dto.DistributorRequest;
import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.service.DistributorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/distributors")
@RequiredArgsConstructor
public class DistributorController {

    private final DistributorService distributorService;

    @GetMapping
    public List<DistributorDto> getAll(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean pendingOnly
    ) {
        return distributorService.getAll(query, pendingOnly);
    }

    @GetMapping("/search")
    public List<DistributorDto> search(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "15") int limit
    ) {
        return distributorService.search(query, limit);
    }

    @GetMapping("/paged")
    public PageResponse<DistributorDto> getPaged(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean pendingOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return distributorService.getPaged(query, pendingOnly, page, size);
    }

    @GetMapping("/{id}/ledger")
    public DistributorLedgerResponse getLedger(@PathVariable Long id) {
        return distributorService.getLedger(id);
    }

    @PostMapping
    public ResponseEntity<DistributorDto> create(@RequestBody DistributorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(distributorService.create(request));
    }

    @PutMapping("/{id}")
    public DistributorDto update(@PathVariable Long id, @RequestBody DistributorRequest request) {
        return distributorService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        distributorService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/payments")
    public ResponseEntity<DistributorPaymentDto> recordPayment(
            @PathVariable Long id,
            @RequestBody DistributorPaymentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(distributorService.recordPayment(id, request));
    }
}
