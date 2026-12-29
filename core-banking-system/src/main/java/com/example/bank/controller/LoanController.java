package com.example.bank.controller;

import com.example.bank.dto.*;
import com.example.bank.enums.LoanStatus;
import com.example.bank.service.LoanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
public class LoanController {

    private final LoanService loanService;

    @PostMapping
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<LoanResponse> applyLoan(@Valid @RequestBody LoanRequest request) {
        return ResponseEntity.ok(loanService.applyLoan(request));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<LoanResponse> approveLoan(@PathVariable Long id) {
        return ResponseEntity.ok(loanService.approveLoan(id));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<LoanResponse> rejectLoan(@PathVariable Long id,
                                                      @RequestBody LoanReviewRequest request) {
        return ResponseEntity.ok(loanService.rejectLoan(id, request.getRejectionReason()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<LoanResponse> getLoan(@PathVariable Long id) {
        return ResponseEntity.ok(loanService.getLoan(id));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<LoanResponse>> getLoansForCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(loanService.getLoansForCustomer(customerId));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<LoanResponse>> getAllLoans() {
        return ResponseEntity.ok(loanService.getAllLoans());
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<List<LoanResponse>> getLoansByStatus(@PathVariable LoanStatus status) {
        return ResponseEntity.ok(loanService.getLoansByStatus(status));
    }
}