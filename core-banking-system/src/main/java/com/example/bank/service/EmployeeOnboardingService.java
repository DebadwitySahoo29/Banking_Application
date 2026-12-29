// package com.example.bank.service;

// import com.example.bank.entity.EmailVerificationToken;
// import com.example.bank.entity.Employee;
// import com.example.bank.enums.AuditAction;
// import com.example.bank.enums.EmployeeStatus;
// import com.example.bank.enums.Role;
// import com.example.bank.repository.EmailVerificationTokenRepository;
// import com.example.bank.security.TokenGenerator;
// import lombok.RequiredArgsConstructor;
// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;

// import java.time.LocalDateTime;

// @Service
// @RequiredArgsConstructor
// public class EmployeeOnboardingService {

//     private final EmailVerificationTokenRepository tokenRepository;
//     private final TokenGenerator tokenGenerator;
//     private final EmailService emailService;
//     private final EmailTemplateService emailTemplateService;
//     private final AuditService auditService;

//     @Value("${app.frontend.url}")
//     private String frontendUrl;

//     @Value("${app.verification.token-expiry-minutes}")
//     private int tokenExpiryMinutes;

//     @Value("${app.onboarding.require-verification-for-admin}")
//     private boolean requireVerificationForAdmin;

//     /**
//      * Sets the employee's initial status and, if verification is required for this role,
//      * generates a token and sends the activation email. Call this AFTER the employee
//      * entity is built but BEFORE it's saved, so the status is correct on first insert.
//      */
//     public EmployeeStatus determineInitialStatus(Role role) {
//         if (role == Role.ADMIN && !requireVerificationForAdmin) {
//             return EmployeeStatus.ACTIVE;
//         }
//         return EmployeeStatus.PENDING_EMAIL_VERIFICATION;
//     }

//     @Transactional
//     public void sendVerificationEmail(Employee employee, Employee createdBy) {
//         if (employee.getStatus() != EmployeeStatus.PENDING_EMAIL_VERIFICATION) {
//             return; // e.g. admin with verification disabled — nothing to send
//         }

//         String rawToken = tokenGenerator.generateRawToken();
//         String hash = tokenGenerator.hash(rawToken);

//         EmailVerificationToken tokenEntity = EmailVerificationToken.builder()
//                 .tokenHash(hash)
//                 .employee(employee)
//                 .expiresAt(LocalDateTime.now().plusMinutes(tokenExpiryMinutes))
//                 .used(false)
//                 .build();
//         tokenRepository.save(tokenEntity);

//         String activationLink = frontendUrl + "/verify-email?token=" + rawToken;

//         String html = emailTemplateService.employeeWelcomeEmail(
//                 employee.getName(), employee.getId(), employee.getRole().name(), activationLink);

//         emailService.sendHtmlEmail(employee.getEmail(),
//                 "Welcome to the Bank - " + employee.getRole().name() + " Account Created", html);

//         auditService.log(AuditAction.EMPLOYEE_CREATED, "Employee", employee.getId().toString(),
//                 "Verification email sent to " + employee.getName() + " (" + employee.getRole() + ") by " +
//                 (createdBy != null ? createdBy.getName() : "SYSTEM"), createdBy);
//     }
// }

package com.example.bank.service;

import com.example.bank.entity.Employee;
import com.example.bank.enums.AuditAction;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmployeeOnboardingService {

    private final EmailService emailService;
    private final EmailTemplateService emailTemplateService;
    private final AuditService auditService;

    public void sendWelcomeEmail(Employee employee, Employee createdBy) {
        String html = emailTemplateService.employeeWelcomeEmail(
                employee.getName(), employee.getId(), employee.getRole().name());

        emailService.sendHtmlEmail(employee.getEmail(),
                "Welcome to the Bank - " + employee.getRole().name() + " Account Created", html);

        auditService.log(AuditAction.EMPLOYEE_CREATED, "Employee", employee.getId().toString(),
                "Welcome email sent to " + employee.getName() + " (" + employee.getRole() + ") by " +
                (createdBy != null ? createdBy.getName() : "SYSTEM"), createdBy);
    }
}