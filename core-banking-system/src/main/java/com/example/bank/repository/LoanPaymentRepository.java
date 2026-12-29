package com.example.bank.repository;

import com.example.bank.entity.LoanPayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LoanPaymentRepository extends JpaRepository<LoanPayment, Long> {
    Optional<LoanPayment> findByRazorpayOrderId(String orderId);
    List<LoanPayment> findByLoanIdOrderByCreatedAtDesc(Long loanId);
}