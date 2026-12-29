package com.example.bank.dto;

import com.example.bank.entity.Loan;
import com.example.bank.enums.LoanStatus;
import com.example.bank.enums.LoanType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class LoanResponse {
    private Long id;
    private Long customerId;
    private String customerName;
    private LoanType loanType;
    private BigDecimal principalAmount;
    private Double annualInterestRate;
    private Integer tenureMonths;
    private BigDecimal emiAmount;
    private BigDecimal totalPayable;
    private Integer emisPaid;
    private Integer emisRemaining;
    private BigDecimal totalPaid;
    private BigDecimal remainingPayable;
    private LoanStatus status;
    private String rejectionReason;
    private String appliedByName;
    private String reviewedByName;
    private LocalDateTime createdAt;

    public static LoanResponse fromEntity(Loan loan) {
        LoanResponse res = new LoanResponse();
        res.setId(loan.getId());
        res.setCustomerId(loan.getCustomer().getId());
        res.setCustomerName(loan.getCustomer().getFullName());
        res.setLoanType(loan.getLoanType());
        res.setPrincipalAmount(loan.getPrincipalAmount());
        res.setAnnualInterestRate(loan.getAnnualInterestRate());
        res.setTenureMonths(loan.getTenureMonths());
        res.setEmiAmount(loan.getEmiAmount());

        BigDecimal totalPayable = loan.getEmiAmount() != null
                ? loan.getEmiAmount().multiply(BigDecimal.valueOf(loan.getTenureMonths()))
                : null;
        res.setTotalPayable(totalPayable);

        int emisPaid = loan.getEmisPaid() != null ? loan.getEmisPaid() : 0;
        res.setEmisPaid(emisPaid);
        res.setEmisRemaining(loan.getTenureMonths() - emisPaid);

        BigDecimal totalPaid = loan.getTotalPaid() != null ? loan.getTotalPaid() : BigDecimal.ZERO;
        res.setTotalPaid(totalPaid);

        if (totalPayable != null) {
            res.setRemainingPayable(totalPayable.subtract(totalPaid));
        }

        res.setStatus(loan.getStatus());
        res.setRejectionReason(loan.getRejectionReason());
        res.setAppliedByName(loan.getAppliedBy() != null ? loan.getAppliedBy().getName() : null);
        res.setReviewedByName(loan.getReviewedBy() != null ? loan.getReviewedBy().getName() : null);
        res.setCreatedAt(loan.getCreatedAt());
        return res;
    }
}