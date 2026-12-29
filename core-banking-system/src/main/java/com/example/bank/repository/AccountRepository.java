package com.example.bank.repository;

import com.example.bank.entity.Account;
import com.example.bank.enums.AccountStatus;
import com.example.bank.repository.projection.AccountTypeCount;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);
    boolean existsByAccountNumber(String accountNumber);
    List<Account> findByCustomerId(Long customerId);
    List<Account> findByStatus(AccountStatus status);

    @Query("SELECT a FROM Account a WHERE a.balance >= :minBalance")
    List<Account> findHighBalanceAccounts(@Param("minBalance") BigDecimal minBalance);

    @Query("SELECT a.accountType as accountType, COUNT(a) as count FROM Account a GROUP BY a.accountType")
    List<Object[]> countByAccountTypeGrouped();

    @Query("SELECT a.accountType AS accountType, COUNT(a) AS count FROM Account a GROUP BY a.accountType")
    List<AccountTypeCount> getAccountTypeDistribution();

    long countByStatus(AccountStatus status);
}