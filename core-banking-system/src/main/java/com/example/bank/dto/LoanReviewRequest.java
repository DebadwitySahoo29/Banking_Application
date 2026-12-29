package com.example.bank.dto;

import lombok.Data;

@Data
public class LoanReviewRequest {
    private String rejectionReason; // required only when rejecting
}