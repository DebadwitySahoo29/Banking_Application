package com.example.bank.service;

import com.example.bank.entity.AuditLog;
import com.example.bank.entity.Employee;
import com.example.bank.enums.AuditAction;
import com.example.bank.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void log(AuditAction action, String entityType, String entityId,
                     String description, Employee performedBy) {
        AuditLog logEntry = AuditLog.builder()
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .description(description)
                .performedBy(performedBy)
                .build();

        auditLogRepository.save(logEntry);
    }
}