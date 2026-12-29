package com.example.bank.repository;

import com.example.bank.entity.Loan;
import com.example.bank.enums.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {
    List<Loan> findByCustomerId(Long customerId);
    List<Loan> findByStatus(LoanStatus status);
    long countByStatus(LoanStatus status);
}