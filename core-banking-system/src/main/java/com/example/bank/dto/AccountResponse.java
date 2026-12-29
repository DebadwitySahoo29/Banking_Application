package com.example.bank.dto;

import com.example.bank.entity.Account;
import com.example.bank.enums.AccountStatus;
import com.example.bank.enums.AccountType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class AccountResponse {
    private Long id;
    private String accountNumber;
    private Long customerId;
    private String customerName;
    private AccountType accountType;
    private AccountStatus status;
    private BigDecimal balance;
    private BigDecimal minimumBalance;
    private String freezeReason;
    private LocalDateTime createdAt;

    public static AccountResponse fromEntity(Account a) {
        AccountResponse res = new AccountResponse();
        res.setId(a.getId());
        res.setAccountNumber(a.getAccountNumber());
        res.setCustomerId(a.getCustomer().getId());
        res.setCustomerName(a.getCustomer().getFullName());
        res.setAccountType(a.getAccountType());
        res.setStatus(a.getStatus());
        res.setBalance(a.getBalance());
        res.setMinimumBalance(a.getMinimumBalance());
        res.setFreezeReason(a.getFreezeReason());
        res.setCreatedAt(a.getCreatedAt());
        return res;
    }
}