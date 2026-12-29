package com.example.bank.repository.projection;

import com.example.bank.enums.AccountType;

public interface AccountTypeCount {
    AccountType getAccountType();
    long getCount();
}