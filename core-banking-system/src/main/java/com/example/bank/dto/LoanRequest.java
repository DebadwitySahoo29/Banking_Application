package com.example.bank.dto;

import com.example.bank.enums.LoanType;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class LoanRequest {

    @NotNull
    private Long customerId;

    @NotNull
    private LoanType loanType;

    @NotNull
    @DecimalMin(value = "1000.00", message = "Loan amount must be at least 1000")
    private BigDecimal principalAmount;

    @NotNull
    @DecimalMin(value = "0.1", message = "Interest rate must be greater than 0")
    private Double annualInterestRate;

    @NotNull
    @Min(value = 3, message = "Minimum tenure is 3 months")
    @Max(value = 360, message = "Maximum tenure is 360 months")
    private Integer tenureMonths;
}