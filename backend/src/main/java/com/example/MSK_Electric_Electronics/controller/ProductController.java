package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.ProductDto;
import com.example.MSK_Electric_Electronics.dto.ProductRequest;
import com.example.MSK_Electric_Electronics.dto.RestockRequest;
import com.example.MSK_Electric_Electronics.dto.StockTransactionResponse;
import com.example.MSK_Electric_Electronics.enums.StockTransactionType;
import com.example.MSK_Electric_Electronics.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public List<ProductDto> getAll(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String stockStatus
    ) {
        return productService.getAllProducts(query, categoryId, stockStatus);
    }

    @GetMapping("/paged")
    public PageResponse<ProductDto> getPaged(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String stockStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return productService.getProductsPaged(query, categoryId, stockStatus, page, size);
    }

    @GetMapping("/search")
    public List<ProductDto> search(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "15") int limit
    ) {
        return productService.searchProducts(query, categoryId, limit);
    }

    @GetMapping("/by-ids")
    public List<ProductDto> getByIds(@RequestParam List<Long> ids) {
        return productService.getProductsByIds(ids);
    }

    @GetMapping("/transactions")
    public List<StockTransactionResponse> getTransactions(
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) StockTransactionType type
    ) {
        return productService.getTransactions(productId, type);
    }

    @GetMapping("/transactions/paged")
    public PageResponse<StockTransactionResponse> getTransactionsPaged(
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) StockTransactionType type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return productService.getTransactionsPaged(productId, type, page, size);
    }

    @PostMapping
    public ResponseEntity<ProductDto> create(@RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }

    @PutMapping("/{id}")
    public ProductDto update(@PathVariable Long id, @RequestBody ProductRequest request) {
        return productService.updateProduct(id, request);
    }

    @PostMapping("/{id}/restock")
    public ProductDto restock(@PathVariable Long id, @RequestBody RestockRequest request) {
        return productService.restockProduct(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
