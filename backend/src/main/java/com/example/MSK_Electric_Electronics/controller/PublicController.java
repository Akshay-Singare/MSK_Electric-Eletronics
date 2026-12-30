package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.PublicProductDto;
import com.example.MSK_Electric_Electronics.dto.QuotationResponse;
import com.example.MSK_Electric_Electronics.dto.SaleResponse;
import com.example.MSK_Electric_Electronics.service.ProductService;
import com.example.MSK_Electric_Electronics.service.QuotationService;
import com.example.MSK_Electric_Electronics.service.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final ProductService productService;
    private final SaleService saleService;
    private final QuotationService quotationService;

    @GetMapping("/products")
    public List<PublicProductDto> getPublicProducts(@RequestParam(defaultValue = "8") int limit) {
        return productService.getPublicProducts(limit);
    }

    @GetMapping("/bills/{token}")
    public SaleResponse getPublicBill(@PathVariable String token) {
        return saleService.getPublicBillByToken(token);
    }

    @GetMapping("/quotations/{token}")
    public QuotationResponse getPublicQuotation(@PathVariable String token) {
        return quotationService.getPublicByToken(token);
    }
}
