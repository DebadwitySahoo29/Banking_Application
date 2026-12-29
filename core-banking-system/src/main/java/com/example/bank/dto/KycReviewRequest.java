package com.example.bank.dto;

import lombok.Data;

@Data
public class KycReviewRequest {
    private String rejectionReason; // only needed when rejecting
}