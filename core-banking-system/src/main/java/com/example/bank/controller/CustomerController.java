package com.example.bank.controller;

import com.example.bank.dto.*;
import com.example.bank.enums.DocumentType;
import com.example.bank.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<CustomerResponse> createCustomer(@Valid @RequestBody CustomerRequest request) {
        return ResponseEntity.ok(customerService.createCustomer(request));
    }

    @PostMapping(value = "/{id}/kyc", consumes = "multipart/form-data")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<CustomerResponse> uploadKyc(
            @PathVariable Long id,
            @RequestParam DocumentType documentType,
            @RequestParam String documentNumber,
            @RequestParam MultipartFile file) {

        return ResponseEntity.ok(customerService.uploadKycDocument(id, documentType, documentNumber, file));
    }

    @PutMapping("/{id}/kyc/approve")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<CustomerResponse> approveKyc(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.approveKyc(id));
    }

    @PutMapping("/{id}/kyc/reject")
    @PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
    public ResponseEntity<CustomerResponse> rejectKyc(@PathVariable Long id,
                                                        @RequestBody KycReviewRequest request) {
        return ResponseEntity.ok(customerService.rejectKyc(id, request.getRejectionReason()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<CustomerResponse> getCustomer(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomer(id));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<CustomerResponse>> getAllCustomers() {
        return ResponseEntity.ok(customerService.getAllCustomers());
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('CLERK', 'MANAGER', 'ADMIN')")
    public ResponseEntity<List<CustomerResponse>> search(@RequestParam String keyword) {
        return ResponseEntity.ok(customerService.search(keyword));
    }
}