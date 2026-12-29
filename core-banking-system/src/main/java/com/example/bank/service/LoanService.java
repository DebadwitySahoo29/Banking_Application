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

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LoanService {

    private final LoanRepository loanRepository;
    private final CustomerRepository customerRepository;
    private final EmployeeRepository employeeRepository;
    private final EmiCalculatorService emiCalculatorService;
    private final AuditService auditService;

    private Employee currentEmployee() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in employee not found"));
    }

    @Transactional
    public LoanResponse applyLoan(LoanRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        if (customer.getKycStatus() != KycStatus.APPROVED) {
            throw new InvalidLoanStateException(
                    "Cannot apply for loan: customer KYC status is " + customer.getKycStatus() + ", must be APPROVED");
        }

        Employee employee = currentEmployee();

        var emi = emiCalculatorService.calculateEmi(
                request.getPrincipalAmount(), request.getAnnualInterestRate(), request.getTenureMonths());

        Loan loan = Loan.builder()
                .customer(customer)
                .loanType(request.getLoanType())
                .principalAmount(request.getPrincipalAmount())
                .annualInterestRate(request.getAnnualInterestRate())
                .tenureMonths(request.getTenureMonths())
                .emiAmount(emi)
                .status(LoanStatus.PENDING)
                .appliedBy(employee)
                .build();

        Loan saved = loanRepository.save(loan);

        auditService.log(AuditAction.LOAN_APPLIED, "Loan", saved.getId().toString(),
                request.getLoanType() + " loan of " + request.getPrincipalAmount() +
                " applied for " + customer.getFullName() + " by " + employee.getName(), employee);

        return LoanResponse.fromEntity(saved);
    }

    @Transactional
    public LoanResponse approveLoan(Long loanId) {
        Loan loan = getLoanOrThrow(loanId);

        if (loan.getStatus() != LoanStatus.PENDING) {
            throw new InvalidLoanStateException(
                    "Loan must be PENDING to approve. Current status: " + loan.getStatus());
        }

        Employee reviewer = currentEmployee();

        loan.setStatus(LoanStatus.APPROVED);
        loan.setReviewedBy(reviewer);
        loan.setRejectionReason(null);

        Loan saved = loanRepository.save(loan);

        auditService.log(AuditAction.LOAN_APPROVED, "Loan", loan.getId().toString(),
                "Loan #" + loan.getId() + " approved for " + loan.getCustomer().getFullName() +
                " by " + reviewer.getName(), reviewer);

        return LoanResponse.fromEntity(saved);
    }

    @Transactional
    public LoanResponse rejectLoan(Long loanId, String reason) {
        Loan loan = getLoanOrThrow(loanId);

        if (loan.getStatus() != LoanStatus.PENDING) {
            throw new InvalidLoanStateException(
                    "Loan must be PENDING to reject. Current status: " + loan.getStatus());
        }
        if (reason == null || reason.isBlank()) {
            throw new InvalidLoanStateException("Rejection reason is required");
        }

        Employee reviewer = currentEmployee();

        loan.setStatus(LoanStatus.REJECTED);
        loan.setRejectionReason(reason);
        loan.setReviewedBy(reviewer);

        Loan saved = loanRepository.save(loan);

        auditService.log(AuditAction.LOAN_REJECTED, "Loan", loan.getId().toString(),
                "Loan #" + loan.getId() + " rejected for " + loan.getCustomer().getFullName() +
                " by " + reviewer.getName() + ". Reason: " + reason, reviewer);

        return LoanResponse.fromEntity(saved);
    }

    public LoanResponse getLoan(Long id) {
        return LoanResponse.fromEntity(getLoanOrThrow(id));
    }

    public List<LoanResponse> getLoansForCustomer(Long customerId) {
        return loanRepository.findByCustomerId(customerId).stream()
                .map(LoanResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<LoanResponse> getAllLoans() {
        return loanRepository.findAll().stream()
                .map(LoanResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<LoanResponse> getLoansByStatus(LoanStatus status) {
        return loanRepository.findByStatus(status).stream()
                .map(LoanResponse::fromEntity)
                .collect(Collectors.toList());
    }

    private Loan getLoanOrThrow(Long id) {
        return loanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with id: " + id));
    }
}