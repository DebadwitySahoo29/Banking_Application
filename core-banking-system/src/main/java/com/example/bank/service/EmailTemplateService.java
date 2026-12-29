package com.example.bank.service;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EmailTemplateService {

    @Value("${app.bank.name}")
    private String bankName;

    private String wrapper(String bodyHtml) {
        return """
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
                <h2 style="color: #1e293b;">%s</h2>
                %s
                <hr style="margin-top: 32px; border: none; border-top: 1px solid #e2e8f0;">
                <p style="color: #94a3b8; font-size: 12px;">This is an automated message from %s. Please do not reply directly to this email.</p>
            </div>
            """.formatted(bankName, bodyHtml, bankName);
    }

    public String employeeWelcomeEmail(String employeeName, Long employeeId, String role) {
    String body = """
        <p>Dear %s,</p>
        <p>You have been successfully assigned as a <strong>%s</strong> at %s.</p>
        <p><strong>Employee ID:</strong> %d<br><strong>Role:</strong> %s</p>
        <p>Your account is active and ready to use. You can log in to the internal banking portal using the email and password provided to you by the administration.</p>
        <p>Regards,<br>%s Administration</p>
        """.formatted(employeeName, role, bankName, employeeId, role, bankName);
    return wrapper(body);
}

    public String employeeDeactivatedEmail(String employeeName, Long employeeId, String role) {
        String body = """
            <p>Dear %s,</p>
            <p>Your employee account has been marked as <strong>inactive</strong> by the bank administration.</p>
            <p><strong>Employee ID:</strong> %d<br><strong>Role:</strong> %s</p>
            <p>You will no longer be able to access the internal banking portal while your account is inactive.</p>
            <p>If you believe this was done incorrectly, please contact the bank administration.</p>
            <p>Regards,<br>%s</p>
            """.formatted(employeeName, employeeId, role, bankName);
        return wrapper(body);
    }

    public String employeeReactivatedEmail(String employeeName, Long employeeId, String role) {
        String body = """
            <p>Dear %s,</p>
            <p>Good news — your employee account has been <strong>reactivated</strong> by the bank administration.</p>
            <p><strong>Employee ID:</strong> %d<br><strong>Role:</strong> %s</p>
            <p>You may now log in to the internal banking portal as usual.</p>
            <p>Regards,<br>%s</p>
            """.formatted(employeeName, employeeId, role, bankName);
        return wrapper(body);
    }

    public String customerAccountCreatedEmail(String customerName, Long customerId,
                                                String accountNumber, String accountType) {
        String maskedNumber = "XXXX XXXX " + accountNumber.substring(accountNumber.length() - 4);
        String body = """
            <p>Dear %s,</p>
            <p>Your account has been successfully created with %s.</p>
            <p><strong>Customer ID:</strong> %d<br>
               <strong>Account Number:</strong> %s<br>
               <strong>Account Type:</strong> %s</p>
            <p>Your account is now ready for use.</p>
            <p>Thank you for banking with us.</p>
            <p>Regards,<br>%s</p>
            """.formatted(customerName, bankName, customerId, maskedNumber, accountType, bankName);
        return wrapper(body);
    }

    public String emiPaymentReceiptEmail(String customerName, Long loanId, BigDecimal amount,
                                       String paymentId, int emisPaid, int totalEmis) {
    String body = """
        <p>Dear %s,</p>
        <p>We have successfully received your EMI payment.</p>
        <p><strong>Loan ID:</strong> %d<br>
           <strong>Amount Paid:</strong> ₹%s<br>
           <strong>Payment Reference:</strong> %s<br>
           <strong>EMIs Paid:</strong> %d of %d</p>
        <p>Thank you for banking with us.</p>
        <p>Regards,<br>%s</p>
        """.formatted(customerName, loanId, amount.toPlainString(), paymentId, emisPaid, totalEmis, bankName);
        return wrapper(body);
    }
}