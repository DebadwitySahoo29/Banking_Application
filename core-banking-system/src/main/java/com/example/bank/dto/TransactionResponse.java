package com.example.bank.dto;

import com.example.bank.entity.Transaction;
import com.example.bank.enums.TransactionMode;
import com.example.bank.enums.TransactionType;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class TransactionResponse {
    private Long id;
    private String transactionRef;
    private String accountNumber;
    private TransactionType type;
    private TransactionMode mode;
    private BigDecimal amount;
    private BigDecimal balanceAfter;
    private String relatedAccountNumber;
    private String remarks;
    private String performedByName;
    private LocalDateTime createdAt;

    public static TransactionResponse fromEntity(Transaction t) {
        TransactionResponse res = new TransactionResponse();
        res.setId(t.getId());
        res.setTransactionRef(t.getTransactionRef());
        res.setAccountNumber(t.getAccount().getAccountNumber());
        res.setType(t.getType());
        res.setMode(t.getMode());
        res.setAmount(t.getAmount());
        res.setBalanceAfter(t.getBalanceAfter());
        res.setRelatedAccountNumber(t.getRelatedAccountNumber());
        res.setRemarks(t.getRemarks());
        res.setPerformedByName(t.getPerformedBy().getName());
        res.setCreatedAt(t.getCreatedAt());
        return res;
    }
}