package com.example.bank.dto;

import com.example.bank.entity.AuditLog;
import com.example.bank.enums.AuditAction;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AuditLogResponse {
    private Long id;
    private AuditAction action;
    private String entityType;
    private String entityId;
    private String description;
    private String performedByName;
    private LocalDateTime timestamp;

    public static AuditLogResponse fromEntity(AuditLog log) {
        AuditLogResponse res = new AuditLogResponse();
        res.setId(log.getId());
        res.setAction(log.getAction());
        res.setEntityType(log.getEntityType());
        res.setEntityId(log.getEntityId());
        res.setDescription(log.getDescription());
        res.setPerformedByName(log.getPerformedBy() != null ? log.getPerformedBy().getName() : "SYSTEM");
        res.setTimestamp(log.getTimestamp());
        return res;
    }
}