package com.example.bank.dto;

import com.example.bank.entity.LoanPayment;
import com.example.bank.enums.PaymentStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class LoanPaymentResponse {
    private Long id;
    private Long loanId;
    private BigDecimal amount;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private PaymentStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;

    public static LoanPaymentResponse fromEntity(LoanPayment p) {
        LoanPaymentResponse res = new LoanPaymentResponse();
        res.setId(p.getId());
        res.setLoanId(p.getLoan().getId());
        res.setAmount(p.getAmount());
        res.setRazorpayOrderId(p.getRazorpayOrderId());
        res.setRazorpayPaymentId(p.getRazorpayPaymentId());
        res.setStatus(p.getStatus());
        res.setCreatedAt(p.getCreatedAt());
        res.setPaidAt(p.getPaidAt());
        return res;
    }
}