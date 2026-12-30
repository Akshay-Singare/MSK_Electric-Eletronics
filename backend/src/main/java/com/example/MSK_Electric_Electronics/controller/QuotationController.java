package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.QuotationRequest;
import com.example.MSK_Electric_Electronics.dto.QuotationResponse;
import com.example.MSK_Electric_Electronics.service.QuotationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quotations")
@RequiredArgsConstructor
public class QuotationController {

    private final QuotationService quotationService;

    @GetMapping
    public List<QuotationResponse> getAll(@RequestParam(required = false) String query) {
        return quotationService.getAll(query);
    }

    @GetMapping("/paged")
    public PageResponse<QuotationResponse> getPaged(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return quotationService.getPaged(query, page, size);
    }

    @PostMapping
    public ResponseEntity<QuotationResponse> create(@RequestBody QuotationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(quotationService.create(request));
    }

    @PutMapping("/{id}")
    public QuotationResponse update(@PathVariable Long id, @RequestBody QuotationRequest request) {
        return quotationService.update(id, request);
    }

    @PatchMapping("/{id}/mark-converted")
    public QuotationResponse markConverted(
            @PathVariable Long id,
            @RequestParam String billNumber
    ) {
        return quotationService.markConverted(id, billNumber);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        quotationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
