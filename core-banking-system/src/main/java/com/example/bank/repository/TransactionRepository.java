package com.example.bank.repository;

import com.example.bank.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByAccountIdOrderByCreatedAtDesc(Long accountId);

    List<Transaction> findTop5ByAccountIdOrderByCreatedAtDesc(Long accountId);

    @Query("SELECT t FROM Transaction t WHERE t.account.id = :accountId " +
           "AND t.createdAt BETWEEN :from AND :to ORDER BY t.createdAt DESC")
    List<Transaction> findByAccountAndDateRange(@Param("accountId") Long accountId,
                                                  @Param("from") LocalDateTime from,
                                                  @Param("to") LocalDateTime to);

    @Query("SELECT t FROM Transaction t WHERE t.account.id = :accountId AND t.type = :type " +
           "ORDER BY t.createdAt DESC")
    List<Transaction> findByAccountAndType(@Param("accountId") Long accountId,
                                             @Param("type") com.example.bank.enums.TransactionType type);

       @Query(value = "SELECT DATE_FORMAT(t.created_at, '%Y-%m') AS month, " +
               "COUNT(*) AS transactionCount, COALESCE(SUM(t.amount), 0) AS totalAmount " +
               "FROM transactions t " +
               "WHERE t.created_at >= :fromDate " +
               "GROUP BY DATE_FORMAT(t.created_at, '%Y-%m') " +
               "ORDER BY month ASC", nativeQuery = true)
       List<Object[]> getMonthlyTransactionStats(@Param("fromDate") java.time.LocalDateTime fromDate);

       @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.type = 'DEPOSIT'")
       java.math.BigDecimal getTotalDeposits();

    long countByType(com.example.bank.enums.TransactionType type);
}