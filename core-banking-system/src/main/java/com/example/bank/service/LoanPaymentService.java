package com.example.bank.service;

import com.example.bank.dto.*;
import com.example.bank.entity.*;
import com.example.bank.enums.*;
import com.example.bank.exception.*;
import com.example.bank.repository.*;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LoanPaymentService {

    private final LoanRepository loanRepository;
    private final LoanPaymentRepository loanPaymentRepository;
    private final EmployeeRepository employeeRepository;
    private final RazorpayClient razorpayClient;
    private final AuditService auditService;
    private final EmailService emailService;
    private final EmailTemplateService emailTemplateService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    private Employee currentEmployee() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Logged-in employee not found"));
    }

    @Transactional
    public PaymentOrderResponse createEmiOrder(CreatePaymentOrderRequest request) {
        Loan loan = loanRepository.findById(request.getLoanId())
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found"));

        if (loan.getStatus() != LoanStatus.APPROVED) {
            throw new InvalidLoanStateException("EMI payments can only be made on an APPROVED loan");
        }
        if (loan.getEmisPaid() >= loan.getTenureMonths()) {
            throw new InvalidLoanStateException("This loan is already fully paid off");
        }

        BigDecimal emiAmount = loan.getEmiAmount();
        // Razorpay works in the smallest currency unit (paise for INR), not rupees
        long amountInPaise = emiAmount.multiply(BigDecimal.valueOf(100)).setScale(0, RoundingMode.HALF_UP).longValue();

        try {
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "loan_" + loan.getId() + "_emi_" + (loan.getEmisPaid() + 1));

            Order order = razorpayClient.orders.create(orderRequest);
            String orderId = order.get("id");

            LoanPayment payment = LoanPayment.builder()
                    .loan(loan)
                    .amount(emiAmount)
                    .razorpayOrderId(orderId)
                    .status(PaymentStatus.CREATED)
                    .initiatedBy(currentEmployee())
                    .build();
            loanPaymentRepository.save(payment);

            auditService.log(AuditAction.LOAN_EMI_PAYMENT_INITIATED, "Loan", loan.getId().toString(),
                    "EMI payment order created for loan #" + loan.getId() + ", amount " + emiAmount,
                    currentEmployee());

            return new PaymentOrderResponse(orderId, razorpayKeyId, amountInPaise, "INR",
                    loan.getId(), loan.getCustomer().getFullName(), loan.getCustomer().getEmail());

        } catch (Exception e) {
            throw new PaymentVerificationException("Failed to create payment order: " + e.getMessage());
        }
    }

    @Transactional
    public LoanPaymentResponse verifyAndRecordPayment(VerifyPaymentRequest request) {
        LoanPayment payment = loanPaymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment order not found"));

        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            throw new PaymentVerificationException("This payment has already been verified and recorded");
        }

        // CRITICAL SECURITY STEP: verify the signature using our secret key.
        // This proves the payment confirmation genuinely came from Razorpay,
        // not a spoofed request pretending the payment succeeded.
        boolean isValid;
        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", request.getRazorpayOrderId());
            options.put("razorpay_payment_id", request.getRazorpayPaymentId());
            options.put("razorpay_signature", request.getRazorpaySignature());

            isValid = Utils.verifyPaymentSignature(options, razorpayKeySecret);
        } catch (Exception e) {
            isValid = false;
        }

        if (!isValid) {
            payment.setStatus(PaymentStatus.FAILED);
            loanPaymentRepository.save(payment);

            auditService.log(AuditAction.LOAN_EMI_PAYMENT_FAILED, "Loan", payment.getLoan().getId().toString(),
                    "EMI payment signature verification FAILED for order " + request.getRazorpayOrderId(), null);

            throw new PaymentVerificationException("Payment verification failed. This payment could not be confirmed.");
        }

        // Signature confirmed genuine — now safe to record success and update the loan
        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());
        loanPaymentRepository.save(payment);

        Loan loan = payment.getLoan();
        loan.setEmisPaid(loan.getEmisPaid() + 1);
        BigDecimal newTotalPaid = (loan.getTotalPaid() == null ? BigDecimal.ZERO : loan.getTotalPaid())
                .add(payment.getAmount());
        loan.setTotalPaid(newTotalPaid);

        if (loan.getEmisPaid() >= loan.getTenureMonths()) {
            loan.setStatus(LoanStatus.CLOSED);
        }
        loanRepository.save(loan);

        auditService.log(AuditAction.LOAN_EMI_PAYMENT_SUCCESS, "Loan", loan.getId().toString(),
                "EMI payment of " + payment.getAmount() + " confirmed for loan #" + loan.getId() +
                " (" + loan.getEmisPaid() + "/" + loan.getTenureMonths() + " paid)", null);

        String html = emailTemplateService.emiPaymentReceiptEmail(
                loan.getCustomer().getFullName(), loan.getId(), payment.getAmount(),
                payment.getRazorpayPaymentId(), loan.getEmisPaid(), loan.getTenureMonths());
        emailService.sendHtmlEmail(loan.getCustomer().getEmail(), "EMI Payment Received", html);

        return LoanPaymentResponse.fromEntity(payment);
    }

    public List<LoanPaymentResponse> getPaymentHistory(Long loanId) {
        return loanPaymentRepository.findByLoanIdOrderByCreatedAtDesc(loanId).stream()
                .map(LoanPaymentResponse::fromEntity)
                .collect(Collectors.toList());
    }
}