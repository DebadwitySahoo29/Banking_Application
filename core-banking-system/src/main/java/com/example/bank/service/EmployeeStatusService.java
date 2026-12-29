package com.example.bank.service;

import com.example.bank.entity.Employee;
import com.example.bank.enums.AuditAction;
import com.example.bank.enums.EmployeeStatus;
import com.example.bank.exception.ResourceNotFoundException;
import com.example.bank.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmployeeStatusService {

    private final EmployeeRepository employeeRepository;
    private final EmailService emailService;
    private final EmailTemplateService emailTemplateService;
    private final AuditService auditService;

    private Employee currentAdmin() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return employeeRepository.findByEmail(email).orElse(null);
    }

    @Transactional
    public Employee deactivate(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        employee.setStatus(EmployeeStatus.INACTIVE);
        Employee saved = employeeRepository.save(employee);

        String html = emailTemplateService.employeeDeactivatedEmail(
                saved.getName(), saved.getId(), saved.getRole().name());
        emailService.sendHtmlEmail(saved.getEmail(), "Your Employee Account Has Been Deactivated", html);

        Employee admin = currentAdmin();
        auditService.log(AuditAction.EMPLOYEE_DEACTIVATED, "Employee", saved.getId().toString(),
                saved.getName() + " deactivated by " + (admin != null ? admin.getName() : "SYSTEM"), admin);

        saved.setPassword(null);
        return saved;
    }

    @Transactional
    public Employee reactivate(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        employee.setStatus(EmployeeStatus.ACTIVE);
        Employee saved = employeeRepository.save(employee);

        String html = emailTemplateService.employeeReactivatedEmail(
                saved.getName(), saved.getId(), saved.getRole().name());
        emailService.sendHtmlEmail(saved.getEmail(), "Your Employee Account Has Been Reactivated", html);

        Employee admin = currentAdmin();
        auditService.log(AuditAction.EMPLOYEE_REACTIVATED, "Employee", saved.getId().toString(),
                saved.getName() + " reactivated by " + (admin != null ? admin.getName() : "SYSTEM"), admin);

        saved.setPassword(null);
        return saved;
    }
}