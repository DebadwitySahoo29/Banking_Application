package com.example.bank.controller;

import com.example.bank.dto.*;
import com.example.bank.enums.TransactionType;
import com.example.bank.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/deposit")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<TransactionResponse> deposit(@Valid @RequestBody DepositWithdrawRequest request) {
        return ResponseEntity.ok(transactionService.deposit(request));
    }

    @PostMapping("/withdraw")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<TransactionResponse> withdraw(@Valid @RequestBody DepositWithdrawRequest request) {
        return ResponseEntity.ok(transactionService.withdraw(request));
    }

    @PostMapping("/transfer")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<TransactionResponse>> transfer(@Valid @RequestBody TransferRequest request) {
        return ResponseEntity.ok(transactionService.transfer(request));
    }

    @GetMapping("/account/{accountId}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<TransactionResponse>> getHistory(@PathVariable Long accountId) {
        return ResponseEntity.ok(transactionService.getHistory(accountId));
    }

    @GetMapping("/account/{accountId}/mini-statement")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<TransactionResponse>> getMiniStatement(@PathVariable Long accountId) {
        return ResponseEntity.ok(transactionService.getMiniStatement(accountId));
    }

    @GetMapping("/account/{accountId}/statement")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<TransactionResponse>> getStatement(
            @PathVariable Long accountId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(transactionService.getStatementByDateRange(accountId, from, to));
    }

    @GetMapping("/account/{accountId}/type/{type}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<TransactionResponse>> getByType(@PathVariable Long accountId,
                                                                  @PathVariable TransactionType type) {
        return ResponseEntity.ok(transactionService.getByType(accountId, type));
    }
}