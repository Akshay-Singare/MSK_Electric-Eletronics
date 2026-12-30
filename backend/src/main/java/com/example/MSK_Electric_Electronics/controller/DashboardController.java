package com.example.MSK_Electric_Electronics.controller;

import com.example.MSK_Electric_Electronics.dto.DashboardResponse;
import com.example.MSK_Electric_Electronics.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public DashboardResponse getSummary() {
        return dashboardService.getSummary();
    }
}
