package com.example.bank.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentOrderResponse {
    private String razorpayOrderId;
    private String razorpayKeyId; // public key, safe to expose to frontend
    private long amountInPaise;
    private String currency;
    private Long loanId;
    private String customerName;
    private String customerEmail;
}