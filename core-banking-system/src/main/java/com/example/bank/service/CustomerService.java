package com.example.bank.service;

import com.example.bank.dto.*;
import com.example.bank.entity.*;
import com.example.bank.enums.*;
import com.example.bank.exception.*;
import com.example.bank.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final KycDocumentRepository kycDocumentRepository;
    private final EmployeeRepository employeeRepository;
    private final FileStorageService fileStorageService;
    private final AuditService auditService;

    private Employee currentEmployee() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in employee not found"));
    }

    @Transactional
    public CustomerResponse createCustomer(CustomerRequest request) {
        if (customerRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Customer with this email already exists");
        }
        if (customerRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new DuplicateResourceException("Customer with this phone number already exists");
        }

        Employee creator = currentEmployee();

        Customer customer = Customer.builder()
                .fullName(request.getFullName())
                .phoneNumber(request.getPhoneNumber())
                .email(request.getEmail())
                .address(request.getAddress())
                .dateOfBirth(request.getDateOfBirth())
                .occupation(request.getOccupation())
                .kycStatus(KycStatus.PENDING)
                .createdBy(creator)
                .build();

        Customer saved = customerRepository.save(customer);

        auditService.log(AuditAction.CUSTOMER_CREATED, "Customer", saved.getId().toString(),
                "Customer " + saved.getFullName() + " created by " + creator.getName(), creator);

        return CustomerResponse.fromEntity(saved);
    }

    @Transactional
    public CustomerResponse uploadKycDocument(Long customerId, DocumentType documentType,
                                               String documentNumber, MultipartFile file) {
        Customer customer = getCustomerOrThrow(customerId);

        if (customer.getKycStatus() == KycStatus.APPROVED) {
            throw new InvalidKycStatusException("KYC already approved; cannot upload more documents");
        }

        String filePath = fileStorageService.storeFile(file);

        KycDocument document = KycDocument.builder()
                .customer(customer)
                .documentType(documentType)
                .documentNumber(documentNumber)
                .filePath(filePath)
                .originalFileName(file.getOriginalFilename())
                .build();

        kycDocumentRepository.save(document);

        if (customer.getKycStatus() == KycStatus.PENDING) {
            customer.setKycStatus(KycStatus.UNDER_REVIEW);
            customerRepository.save(customer);
        }

        Employee actor = currentEmployee();
        auditService.log(AuditAction.KYC_DOCUMENT_UPLOADED, "Customer", customer.getId().toString(),
                documentType + " document uploaded for " + customer.getFullName() + " by " + actor.getName(), actor);

        return CustomerResponse.fromEntity(customer);
    }

    @Transactional
    public CustomerResponse approveKyc(Long customerId) {
        Customer customer = getCustomerOrThrow(customerId);

        if (customer.getKycStatus() != KycStatus.UNDER_REVIEW) {
            throw new InvalidKycStatusException(
                    "KYC must be UNDER_REVIEW to approve. Current status: " + customer.getKycStatus());
        }

        Employee reviewer = currentEmployee();

        customer.setKycStatus(KycStatus.APPROVED);
        customer.setKycRejectionReason(null);
        customer.setReviewedBy(reviewer);

        Customer saved = customerRepository.save(customer);

        auditService.log(AuditAction.KYC_APPROVED, "Customer", customer.getId().toString(),
                "KYC approved for " + customer.getFullName() + " by " + reviewer.getName(), reviewer);

        return CustomerResponse.fromEntity(saved);
    }

    @Transactional
    public CustomerResponse rejectKyc(Long customerId, String reason) {
        Customer customer = getCustomerOrThrow(customerId);

        if (customer.getKycStatus() != KycStatus.UNDER_REVIEW) {
            throw new InvalidKycStatusException(
                    "KYC must be UNDER_REVIEW to reject. Current status: " + customer.getKycStatus());
        }
        if (reason == null || reason.isBlank()) {
            throw new InvalidKycStatusException("Rejection reason is required");
        }

        Employee reviewer = currentEmployee();

        customer.setKycStatus(KycStatus.REJECTED);
        customer.setKycRejectionReason(reason);
        customer.setReviewedBy(reviewer);

        Customer saved = customerRepository.save(customer);

        auditService.log(AuditAction.KYC_REJECTED, "Customer", customer.getId().toString(),
                "KYC rejected for " + customer.getFullName() + " by " + reviewer.getName() + ". Reason: " + reason, reviewer);

        return CustomerResponse.fromEntity(saved);
    }

    public CustomerResponse getCustomer(Long id) {
        return CustomerResponse.fromEntity(getCustomerOrThrow(id));
    }

    public List<CustomerResponse> getAllCustomers() {
        return customerRepository.findAll().stream()
                .map(CustomerResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<CustomerResponse> search(String keyword) {
        return customerRepository.searchByNameOrPhone(keyword).stream()
                .map(CustomerResponse::fromEntity)
                .collect(Collectors.toList());
    }

    private Customer getCustomerOrThrow(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }
}