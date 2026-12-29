package com.example.bank.service;

import com.example.bank.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
@RequiredArgsConstructor
public class AccountNumberGenerator {

    private final AccountRepository accountRepository;
    private static final SecureRandom RANDOM = new SecureRandom();

    public String generate() {
        String accountNumber;
        do {
            // 12-digit account number, prefixed so it never starts with 0
            StringBuilder sb = new StringBuilder();
            sb.append(1 + RANDOM.nextInt(9)); // first digit 1-9
            for (int i = 0; i < 11; i++) {
                sb.append(RANDOM.nextInt(10));
            }
            accountNumber = sb.toString();
        } while (accountRepository.existsByAccountNumber(accountNumber));

        return accountNumber;
    }
}