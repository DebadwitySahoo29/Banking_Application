package com.example.bank.service;

import com.example.bank.dto.ManagerHandoverRequest;
import com.example.bank.entity.Employee;
import com.example.bank.enums.AuditAction;
import com.example.bank.enums.EmployeeStatus;
import com.example.bank.enums.Role;
import com.example.bank.exception.DuplicateResourceException;
import com.example.bank.exception.ResourceNotFoundException;
import com.example.bank.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ManagerHandoverService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;
    private final EmailService emailService;
    private final EmailTemplateService emailTemplateService;
    private final EmployeeOnboardingService onboardingService;

    @Transactional
public Employee handoverManager(ManagerHandoverRequest request) {
    if (employeeRepository.existsByEmail(request.getNewManagerEmail())) {
        throw new DuplicateResourceException("An employee with this email already exists");
    }

    String adminEmail = SecurityContextHolder.getContext().getAuthentication().getName();
    Employee admin = employeeRepository.findByEmail(adminEmail)
            .orElseThrow(() -> new ResourceNotFoundException("Logged-in admin not found"));

    List<Employee> currentManagers = employeeRepository.findByRoleAndStatus(Role.MANAGER, EmployeeStatus.ACTIVE);
    for (Employee oldManager : currentManagers) {
        oldManager.setStatus(EmployeeStatus.INACTIVE);
        employeeRepository.save(oldManager);

        String deactivationHtml = emailTemplateService.employeeDeactivatedEmail(
                oldManager.getName(), oldManager.getId(), oldManager.getRole().name());
        emailService.sendHtmlEmail(oldManager.getEmail(), "Your Employee Account Has Been Deactivated", deactivationHtml);
    }

    Employee newManager = Employee.builder()
            .name(request.getNewManagerName())
            .email(request.getNewManagerEmail())
            .password(passwordEncoder.encode(request.getNewManagerPassword()))
            .role(Role.MANAGER)
            .status(EmployeeStatus.ACTIVE)
            .build();

    Employee saved = employeeRepository.save(newManager);
    onboardingService.sendWelcomeEmail(saved, admin);

    String oldNames = currentManagers.isEmpty() ? "none"
            : currentManagers.stream().map(Employee::getName).reduce((a, b) -> a + ", " + b).orElse("none");

    auditService.log(AuditAction.MANAGER_HANDOVER, "Employee", saved.getId().toString(),
            "Manager handover: " + oldNames + " deactivated, " + saved.getName() +
            " activated as new Manager by " + admin.getName(), admin);

                return saved;
        }
}