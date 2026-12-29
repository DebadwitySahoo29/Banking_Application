package com.example.bank.dto;

import com.example.bank.enums.AccountType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AccountRequest {

    @NotNull
    private Long customerId;

    @NotNull
    private AccountType accountType;
}