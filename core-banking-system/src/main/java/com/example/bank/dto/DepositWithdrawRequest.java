package com.example.bank.dto;

import com.example.bank.enums.TransactionMode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class DepositWithdrawRequest {

    @NotNull
    private Long accountId;

    @NotNull
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    private BigDecimal amount;

    @NotNull
    private TransactionMode mode; // CASH or CHEQUE

    private String remarks;
}