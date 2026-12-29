package com.example.bank.controller;

import com.example.bank.dto.*;
import com.example.bank.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> getSummary() {
        return ResponseEntity.ok(dashboardService.getSummary());
    }

    @GetMapping("/monthly-transactions")
    public ResponseEntity<List<MonthlyTransactionStat>> getMonthlyStats() {
        return ResponseEntity.ok(dashboardService.getMonthlyTransactionStats());
    }

    @GetMapping("/account-distribution")
    public ResponseEntity<List<AccountTypeDistribution>> getAccountDistribution() {
        return ResponseEntity.ok(dashboardService.getAccountTypeDistribution());
    }
}