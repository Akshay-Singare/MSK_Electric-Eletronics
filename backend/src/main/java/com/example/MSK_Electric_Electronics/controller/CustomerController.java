package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.CustomerDto;
import com.example.MSK_Electric_Electronics.dto.CustomerRequest;
import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.SaleResponse;
import com.example.MSK_Electric_Electronics.service.CustomerService;
import com.example.MSK_Electric_Electronics.service.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;
    private final SaleService saleService;

    @GetMapping
    public List<CustomerDto> getAll(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean pendingOnly
    ) {
        return customerService.getAllCustomers(query, pendingOnly);
    }

    @GetMapping("/paged")
    public PageResponse<CustomerDto> getPaged(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean pendingOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return customerService.getCustomersPaged(query, pendingOnly, page, size);
    }

    @GetMapping("/by-mobile/{mobile}")
    public ResponseEntity<CustomerDto> findByMobile(@PathVariable String mobile) {
        return customerService.findByMobile(mobile)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}/sales")
    public List<SaleResponse> getCustomerSales(@PathVariable Long id) {
        return saleService.getSalesByCustomer(id);
    }

    @PostMapping
    public ResponseEntity<CustomerDto> create(@RequestBody CustomerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(customerService.createCustomer(request));
    }

    @PutMapping("/{id}")
    public CustomerDto update(@PathVariable Long id, @RequestBody CustomerRequest request) {
        return customerService.updateCustomer(id, request);
    }
}
