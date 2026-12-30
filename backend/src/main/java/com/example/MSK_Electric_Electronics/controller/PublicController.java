package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.PublicProductDto;
import com.example.MSK_Electric_Electronics.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final ProductService productService;

    @GetMapping("/products")
    public List<PublicProductDto> getPublicProducts(@RequestParam(defaultValue = "8") int limit) {
        return productService.getPublicProducts(limit);
    }
}
