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
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final EmployeeRepository employeeRepository;
    private final AccountNumberGenerator accountNumberGenerator;
    private final AuditService auditService;
    private final EmailTemplateService emailTemplateService;
    private final EmailService emailService;

    private static final Map<AccountType, BigDecimal> MIN_BALANCE_RULES = Map.of(
            AccountType.SAVINGS, new BigDecimal("1000.00"),
            AccountType.CURRENT, new BigDecimal("5000.00"),
            AccountType.SALARY, BigDecimal.ZERO
    );

    private Employee currentEmployee() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in employee not found"));
    }

    @Transactional
    public AccountResponse openAccount(AccountRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        if (customer.getKycStatus() != KycStatus.APPROVED) {
            throw new InvalidAccountStateException(
                    "Cannot open account: KYC status is " + customer.getKycStatus() + ", must be APPROVED");
        }

        Employee employee = currentEmployee();
        BigDecimal minBalance = MIN_BALANCE_RULES.get(request.getAccountType());

        Account account = Account.builder()
                .accountNumber(accountNumberGenerator.generate())
                .customer(customer)
                .accountType(request.getAccountType())
                .status(AccountStatus.ACTIVE)
                .balance(BigDecimal.ZERO)
                .minimumBalance(minBalance)
                .openedBy(employee)
                .build();

        Account saved = accountRepository.save(account);

auditService.log(AuditAction.ACCOUNT_OPENED, "Account", saved.getAccountNumber(),
        "Account " + saved.getAccountNumber() + " opened for " + customer.getFullName() +
        " by " + employee.getName(), employee);

String html = emailTemplateService.customerAccountCreatedEmail(
        customer.getFullName(), customer.getId(), saved.getAccountNumber(), saved.getAccountType().name());
emailService.sendHtmlEmail(customer.getEmail(), "Account Created Successfully", html);

return AccountResponse.fromEntity(saved);
    }

    @Transactional
    public AccountResponse freezeAccount(Long accountId, String reason) {
        Account account = getAccountOrThrow(accountId);

        if (account.getStatus() == AccountStatus.CLOSED) {
            throw new InvalidAccountStateException("Cannot freeze a closed account");
        }
        if (account.getStatus() == AccountStatus.FROZEN) {
            throw new InvalidAccountStateException("Account is already frozen");
        }

        Employee actor = currentEmployee();

        account.setStatus(AccountStatus.FROZEN);
        account.setFreezeReason(reason);

        Account saved = accountRepository.save(account);

        auditService.log(AuditAction.ACCOUNT_FROZEN, "Account", account.getAccountNumber(),
                "Account " + account.getAccountNumber() + " frozen by " + actor.getName() + ". Reason: " + reason, actor);

        return AccountResponse.fromEntity(saved);
    }

    @Transactional
    public AccountResponse unfreezeAccount(Long accountId) {
        Account account = getAccountOrThrow(accountId);

        if (account.getStatus() != AccountStatus.FROZEN) {
            throw new InvalidAccountStateException("Account is not frozen");
        }

        Employee actor = currentEmployee();

        account.setStatus(AccountStatus.ACTIVE);
        account.setFreezeReason(null);

        Account saved = accountRepository.save(account);

        auditService.log(AuditAction.ACCOUNT_UNFROZEN, "Account", account.getAccountNumber(),
                "Account " + account.getAccountNumber() + " unfrozen by " + actor.getName(), actor);

        return AccountResponse.fromEntity(saved);
    }

    @Transactional
    public AccountResponse closeAccount(Long accountId) {
        Account account = getAccountOrThrow(accountId);

        if (account.getBalance().compareTo(BigDecimal.ZERO) != 0) {
            throw new InvalidAccountStateException(
                    "Cannot close account with non-zero balance. Current balance: " + account.getBalance());
        }

        Employee actor = currentEmployee();

        account.setStatus(AccountStatus.CLOSED);

        Account saved = accountRepository.save(account);

        auditService.log(AuditAction.ACCOUNT_CLOSED, "Account", account.getAccountNumber(),
                "Account " + account.getAccountNumber() + " closed by " + actor.getName(), actor);

        return AccountResponse.fromEntity(saved);
    }

    public AccountResponse getAccount(Long id) {
        return AccountResponse.fromEntity(getAccountOrThrow(id));
    }

    public AccountResponse getByAccountNumber(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountNumber));
        return AccountResponse.fromEntity(account);
    }

    public List<AccountResponse> getAccountsForCustomer(Long customerId) {
        return accountRepository.findByCustomerId(customerId).stream()
                .map(AccountResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<AccountResponse> getAllAccounts() {
        return accountRepository.findAll().stream()
                .map(AccountResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<AccountResponse> getActiveAccounts() {
        return accountRepository.findByStatus(AccountStatus.ACTIVE).stream()
                .map(AccountResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<AccountResponse> getHighBalanceAccounts(BigDecimal threshold) {
        return accountRepository.findHighBalanceAccounts(threshold).stream()
                .map(AccountResponse::fromEntity)
                .collect(Collectors.toList());
    }

    private Account getAccountOrThrow(Long id) {
        return accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with id: " + id));
    }
}