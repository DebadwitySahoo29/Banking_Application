package com.example.bank.controller;

import com.example.bank.dto.*;
import com.example.bank.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<AccountResponse> openAccount(@Valid @RequestBody AccountRequest request) {
        return ResponseEntity.ok(accountService.openAccount(request));
    }

    @PutMapping("/{id}/freeze")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<AccountResponse> freezeAccount(@PathVariable Long id,
                                                            @Valid @RequestBody FreezeAccountRequest request) {
        return ResponseEntity.ok(accountService.freezeAccount(id, request.getReason()));
    }

    @PutMapping("/{id}/unfreeze")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<AccountResponse> unfreezeAccount(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.unfreezeAccount(id));
    }

    @PutMapping("/{id}/close")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<AccountResponse> closeAccount(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.closeAccount(id));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<AccountResponse> getAccount(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getAccount(id));
    }

    @GetMapping("/number/{accountNumber}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<AccountResponse> getByAccountNumber(@PathVariable String accountNumber) {
        return ResponseEntity.ok(accountService.getByAccountNumber(accountNumber));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<AccountResponse>> getAccountsForCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(accountService.getAccountsForCustomer(customerId));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<AccountResponse>> getAllAccounts() {
        return ResponseEntity.ok(accountService.getAllAccounts());
    }

    @GetMapping("/filter/active")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<AccountResponse>> getActiveAccounts() {
        return ResponseEntity.ok(accountService.getActiveAccounts());
    }

    @GetMapping("/filter/high-balance")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<AccountResponse>> getHighBalanceAccounts(
            @RequestParam(defaultValue = "50000") BigDecimal threshold) {
        return ResponseEntity.ok(accountService.getHighBalanceAccounts(threshold));
    }
}