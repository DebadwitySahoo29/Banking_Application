package com.example.bank.service;

import com.example.bank.dto.*;
import com.example.bank.enums.*;
import com.example.bank.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final LoanRepository loanRepository;

    public DashboardSummaryResponse getSummary() {
        long totalCustomers = customerRepository.count();
        long totalAccounts = accountRepository.count();
        long activeAccounts = accountRepository.countByStatus(AccountStatus.ACTIVE);
        long frozenAccounts = accountRepository.countByStatus(AccountStatus.FROZEN);
        long totalTransactions = transactionRepository.count();
        BigDecimal totalDeposits = transactionRepository.getTotalDeposits();
        long pendingKyc = customerRepository.countByKycStatus(KycStatus.UNDER_REVIEW)
                + customerRepository.countByKycStatus(KycStatus.PENDING);
        long pendingLoans = loanRepository.countByStatus(LoanStatus.PENDING);

        return new DashboardSummaryResponse(totalCustomers, totalAccounts, activeAccounts,
                frozenAccounts, totalTransactions, totalDeposits, pendingKyc, pendingLoans);
    }

    public List<MonthlyTransactionStat> getMonthlyTransactionStats() {
        LocalDateTime sixMonthsAgo = YearMonth.now().minusMonths(5).atDay(1).atStartOfDay();

        List<Object[]> rows = transactionRepository.getMonthlyTransactionStats(sixMonthsAgo);

        Map<String, MonthlyTransactionStat> resultMap = rows.stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> new MonthlyTransactionStat(
                                (String) row[0],
                                ((Number) row[1]).longValue(),
                                (BigDecimal) row[2]
                        )
                ));

        // Fill in months with zero activity so the chart doesn't have gaps
        List<MonthlyTransactionStat> fullSeries = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = YearMonth.now().minusMonths(i);
            String key = ym.toString(); // "2026-02"
            fullSeries.add(resultMap.getOrDefault(key,
                    new MonthlyTransactionStat(key, 0L, BigDecimal.ZERO)));
        }

        return fullSeries;
    }

    public List<AccountTypeDistribution> getAccountTypeDistribution() {
        return accountRepository.getAccountTypeDistribution().stream()
                .map(row -> new AccountTypeDistribution(row.getAccountType(), row.getCount()))
                .collect(Collectors.toList());
    }
}