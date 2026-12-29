// package com.example.bank.service;

// import com.example.bank.dto.*;
// import com.example.bank.entity.EmailVerificationToken;
// import com.example.bank.entity.Employee;
// import com.example.bank.enums.AuditAction;
// import com.example.bank.enums.EmployeeStatus;
// import com.example.bank.exception.*;
// import com.example.bank.repository.EmailVerificationTokenRepository;
// import com.example.bank.repository.EmployeeRepository;
// import com.example.bank.security.JwtUtil;

// import jakarta.transaction.Transactional;
// import lombok.RequiredArgsConstructor;
// import org.springframework.security.authentication.AuthenticationManager;
// import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
// import org.springframework.security.core.context.SecurityContextHolder;
// import org.springframework.security.crypto.password.PasswordEncoder;
// import org.springframework.stereotype.Service;

// import java.time.LocalDateTime;

// @Service
// @RequiredArgsConstructor
// public class AuthService {

//     private final EmployeeRepository employeeRepository;
//     private final PasswordEncoder passwordEncoder;
//     private final JwtUtil jwtUtil;
//     private final AuthenticationManager authenticationManager;
//     private final AuditService auditService;
//     private final EmployeeOnboardingService onboardingService;
//     private final EmailVerificationTokenRepository tokenRepository;

//     public AuthResponse login(LoginRequest request) {
//         // Verify credentials first (this also throws BadCredentialsException for
//         // nonexistent emails, so we don't leak account-status info pre-authentication)
//         authenticationManager.authenticate(
//                 new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
//         );

//         Employee employee = employeeRepository.findByEmail(request.getEmail())
//                 .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

//         if (employee.getStatus() == EmployeeStatus.PENDING_EMAIL_VERIFICATION) {
//             throw new EmailNotVerifiedException(
//                     "Please verify your email before logging in. Check your inbox for the activation link.");
//         }
//         if (employee.getStatus() == EmployeeStatus.INACTIVE) {
//             throw new AccountDeactivatedException(
//                     "This account has been deactivated. Contact your administrator.");
//         }

//         String token = jwtUtil.generateToken(employee.getEmail(), employee.getRole().name());

//         return new AuthResponse(token, employee.getName(), employee.getRole().name());
//     }

//     @Transactional
//     public Employee registerEmployee(RegisterEmployeeRequest request) {
//         if (employeeRepository.existsByEmail(request.getEmail())) {
//             throw new DuplicateResourceException("Employee with this email already exists");
//         }

//         EmployeeStatus initialStatus = onboardingService.determineInitialStatus(request.getRole());

//         Employee employee = Employee.builder()
//                 .name(request.getName())
//                 .email(request.getEmail())
//                 .password(passwordEncoder.encode(request.getPassword()))
//                 .role(request.getRole())
//                 .status(initialStatus)
//                 .build();

//         Employee saved = employeeRepository.save(employee);

//         String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
//         Employee admin = employeeRepository.findByEmail(adminEmail).orElse(null);

//         if (initialStatus == EmployeeStatus.PENDING_EMAIL_VERIFICATION) {
//             onboardingService.sendVerificationEmail(saved, admin);
//         } else {
//             auditService.log(AuditAction.EMPLOYEE_CREATED, "Employee", saved.getId().toString(),
//                     saved.getName() + " (" + saved.getRole() + ") created by " +
//                     (admin != null ? admin.getName() : "SYSTEM") + " (no verification required)", admin);
//         }

//         return saved;
//     }

//     @Transactional
//     public void verifyEmail(String rawToken) {
//         String hash = new com.example.bank.security.TokenGenerator().hash(rawToken);

//         EmailVerificationToken tokenEntity = tokenRepository.findByTokenHash(hash)
//                 .orElseThrow(() -> new InvalidTokenException("Verification link is invalid or expired."));

//         if (tokenEntity.isUsed()) {
//             throw new InvalidTokenException("This verification link has already been used.");
//         }
//         if (tokenEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
//             throw new InvalidTokenException("Verification link is invalid or expired.");
//         }

//         Employee employee = tokenEntity.getEmployee();
//         employee.setStatus(EmployeeStatus.ACTIVE);
//         employeeRepository.save(employee);

//         tokenEntity.setUsed(true);
//         tokenRepository.save(tokenEntity);

//         auditService.log(AuditAction.EMPLOYEE_EMAIL_VERIFIED, "Employee", employee.getId().toString(),
//                 employee.getName() + " verified their email and is now ACTIVE", employee);
//     }

//     @Transactional
//     public void resendVerification(String email) {
//         Employee employee = employeeRepository.findByEmail(email)
//                 .orElseThrow(() -> new ResourceNotFoundException("No account found with this email"));

//         if (employee.getStatus() != EmployeeStatus.PENDING_EMAIL_VERIFICATION) {
//             throw new InvalidTokenException("This account does not require email verification.");
//         }

//         onboardingService.sendVerificationEmail(employee, null);

//         auditService.log(AuditAction.EMPLOYEE_VERIFICATION_RESENT, "Employee", employee.getId().toString(),
//                 "Verification email resent to " + employee.getName(), null);
//     }
// }


package com.example.bank.service;

import com.example.bank.dto.*;
import com.example.bank.entity.Employee;
import com.example.bank.enums.EmployeeStatus;
import com.example.bank.exception.*;
import com.example.bank.repository.EmployeeRepository;
import com.example.bank.security.JwtUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final EmployeeOnboardingService onboardingService;

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        Employee employee = employeeRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        if (employee.getStatus() == EmployeeStatus.INACTIVE) {
            throw new AccountDeactivatedException(
                    "This account has been deactivated. Contact your administrator.");
        }

        String token = jwtUtil.generateToken(employee.getEmail(), employee.getRole().name());

        return new AuthResponse(token, employee.getName(), employee.getRole().name());
    }

    @Transactional
    public Employee registerEmployee(RegisterEmployeeRequest request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Employee with this email already exists");
        }

        Employee employee = Employee.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .status(EmployeeStatus.ACTIVE)
                .build();

        Employee saved = employeeRepository.save(employee);

        String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        Employee admin = employeeRepository.findByEmail(adminEmail).orElse(null);

        onboardingService.sendWelcomeEmail(saved, admin);

        return saved;
    }
}