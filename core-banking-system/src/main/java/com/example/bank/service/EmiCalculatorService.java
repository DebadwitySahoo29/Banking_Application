package com.example.bank.service;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

@Component
public class EmiCalculatorService {

    /**
     * Standard reducing-balance EMI formula:
     * EMI = P * r * (1+r)^n / ((1+r)^n - 1)
     * where P = principal, r = monthly interest rate, n = tenure in months
     */
    public BigDecimal calculateEmi(BigDecimal principal, Double annualInterestRate, Integer tenureMonths) {
        double monthlyRate = (annualInterestRate / 12) / 100;

        if (monthlyRate == 0) {
            // Zero-interest edge case: straight division
            return principal.divide(BigDecimal.valueOf(tenureMonths), 2, RoundingMode.HALF_UP);
        }

        double factor = Math.pow(1 + monthlyRate, tenureMonths);
        double emi = principal.doubleValue() * monthlyRate * factor / (factor - 1);

        return BigDecimal.valueOf(emi).setScale(2, RoundingMode.HALF_UP);
    }
}