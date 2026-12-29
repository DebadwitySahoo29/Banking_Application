package com.example.bank.controller;

import com.example.bank.dto.*;
import com.example.bank.service.LoanPaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans/payments")
@RequiredArgsConstructor
public class LoanPaymentController {

    private final LoanPaymentService loanPaymentService;

    @PostMapping("/create-order")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<PaymentOrderResponse> createOrder(@Valid @RequestBody CreatePaymentOrderRequest request) {
        return ResponseEntity.ok(loanPaymentService.createEmiOrder(request));
    }

    @PostMapping("/verify")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<LoanPaymentResponse> verifyPayment(@Valid @RequestBody VerifyPaymentRequest request) {
        return ResponseEntity.ok(loanPaymentService.verifyAndRecordPayment(request));
    }

    @GetMapping("/loan/{loanId}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<LoanPaymentResponse>> getHistory(@PathVariable Long loanId) {
        return ResponseEntity.ok(loanPaymentService.getPaymentHistory(loanId));
    }
}