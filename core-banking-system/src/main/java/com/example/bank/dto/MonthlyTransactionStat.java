package com.example.bank.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyTransactionStat {
    private String month;       // e.g. "2026-02"
    private long transactionCount;
    private BigDecimal totalAmount;
}