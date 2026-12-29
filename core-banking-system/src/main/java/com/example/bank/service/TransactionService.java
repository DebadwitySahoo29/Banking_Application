package com.example.bank.service;

import com.example.bank.dto.*;
import com.example.bank.entity.*;
import com.example.bank.enums.*;
import com.example.bank.exception.*;
import com.example.bank.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditService auditService;

    private Employee currentEmployee() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in employee not found"));
    }

    private String generateRef() {
        return "TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }

    private void assertAccountOperable(Account account) {
        if (account.getStatus() == AccountStatus.FROZEN) {
            throw new InvalidAccountStateException("Account is FROZEN. Transactions are not allowed.");
        }
        if (account.getStatus() == AccountStatus.CLOSED) {
            throw new InvalidAccountStateException("Account is CLOSED. Transactions are not allowed.");
        }
    }

    @Transactional
    public TransactionResponse deposit(DepositWithdrawRequest request) {
        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        assertAccountOperable(account);

        Employee actor = currentEmployee();

        BigDecimal newBalance = account.getBalance().add(request.getAmount());
        account.setBalance(newBalance);
        accountRepository.save(account);

        Transaction txn = Transaction.builder()
                .transactionRef(generateRef())
                .account(account)
                .type(TransactionType.DEPOSIT)
                .mode(request.getMode())
                .amount(request.getAmount())
                .balanceAfter(newBalance)
                .remarks(request.getRemarks())
                .performedBy(actor)
                .build();

        Transaction saved = transactionRepository.save(txn);

        auditService.log(AuditAction.DEPOSIT, "Transaction", saved.getTransactionRef(),
                "Deposit of " + request.getAmount() + " to " + account.getAccountNumber() + " by " + actor.getName(), actor);

        return TransactionResponse.fromEntity(saved);
    }

    @Transactional
    public TransactionResponse withdraw(DepositWithdrawRequest request) {
        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        assertAccountOperable(account);

        BigDecimal balanceAfterWithdrawal = account.getBalance().subtract(request.getAmount());

        if (balanceAfterWithdrawal.compareTo(account.getMinimumBalance()) < 0) {
            throw new InsufficientBalanceException(
                    "Insufficient balance. Available: " + account.getBalance() +
                    ", Minimum required: " + account.getMinimumBalance());
        }

        Employee actor = currentEmployee();

        account.setBalance(balanceAfterWithdrawal);
        accountRepository.save(account);

        Transaction txn = Transaction.builder()
                .transactionRef(generateRef())
                .account(account)
                .type(TransactionType.WITHDRAWAL)
                .mode(request.getMode())
                .amount(request.getAmount())
                .balanceAfter(balanceAfterWithdrawal)
                .remarks(request.getRemarks())
                .performedBy(actor)
                .build();

        Transaction saved = transactionRepository.save(txn);

        auditService.log(AuditAction.WITHDRAWAL, "Transaction", saved.getTransactionRef(),
                "Withdrawal of " + request.getAmount() + " from " + account.getAccountNumber() + " by " + actor.getName(), actor);

        return TransactionResponse.fromEntity(saved);
    }

    @Transactional
    public List<TransactionResponse> transfer(TransferRequest request) {
        if (request.getFromAccountNumber().equals(request.getToAccountNumber())) {
            throw new InvalidAccountStateException("Cannot transfer to the same account");
        }

        Account fromAccount = accountRepository.findByAccountNumber(request.getFromAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found"));
        Account toAccount = accountRepository.findByAccountNumber(request.getToAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Destination account not found"));

        assertAccountOperable(fromAccount);
        assertAccountOperable(toAccount);

        BigDecimal fromBalanceAfter = fromAccount.getBalance().subtract(request.getAmount());
        if (fromBalanceAfter.compareTo(fromAccount.getMinimumBalance()) < 0) {
            throw new InsufficientBalanceException(
                    "Insufficient balance in source account. Available: " + fromAccount.getBalance() +
                    ", Minimum required: " + fromAccount.getMinimumBalance());
        }

        BigDecimal toBalanceAfter = toAccount.getBalance().add(request.getAmount());

        fromAccount.setBalance(fromBalanceAfter);
        toAccount.setBalance(toBalanceAfter);
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        Employee employee = currentEmployee();
        String sharedRef = generateRef();

        Transaction debitTxn = Transaction.builder()
                .transactionRef(sharedRef + "-D")
                .account(fromAccount)
                .type(TransactionType.TRANSFER_OUT)
                .mode(TransactionMode.ACCOUNT_TRANSFER)
                .amount(request.getAmount())
                .balanceAfter(fromBalanceAfter)
                .relatedAccountNumber(toAccount.getAccountNumber())
                .remarks(request.getRemarks())
                .performedBy(employee)
                .build();

        Transaction creditTxn = Transaction.builder()
                .transactionRef(sharedRef + "-C")
                .account(toAccount)
                .type(TransactionType.TRANSFER_IN)
                .mode(TransactionMode.ACCOUNT_TRANSFER)
                .amount(request.getAmount())
                .balanceAfter(toBalanceAfter)
                .relatedAccountNumber(fromAccount.getAccountNumber())
                .remarks(request.getRemarks())
                .performedBy(employee)
                .build();

        transactionRepository.save(debitTxn);
        transactionRepository.save(creditTxn);

        auditService.log(AuditAction.TRANSFER, "Transaction", sharedRef,
                "Transfer of " + request.getAmount() + " from " + fromAccount.getAccountNumber() +
                " to " + toAccount.getAccountNumber() + " by " + employee.getName(), employee);

        return List.of(TransactionResponse.fromEntity(debitTxn), TransactionResponse.fromEntity(creditTxn));
    }

    public List<TransactionResponse> getHistory(Long accountId) {
        return transactionRepository.findByAccountIdOrderByCreatedAtDesc(accountId).stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getMiniStatement(Long accountId) {
        return transactionRepository.findTop5ByAccountIdOrderByCreatedAtDesc(accountId).stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getStatementByDateRange(Long accountId, LocalDateTime from, LocalDateTime to) {
        return transactionRepository.findByAccountAndDateRange(accountId, from, to).stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getByType(Long accountId, TransactionType type) {
        return transactionRepository.findByAccountAndType(accountId, type).stream()
                .map(TransactionResponse::fromEntity)
                .collect(Collectors.toList());
    }
}