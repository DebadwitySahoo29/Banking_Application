package com.example.bank.controller;

import com.example.bank.dto.AuditLogResponse;
import com.example.bank.enums.AuditAction;
import com.example.bank.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    @GetMapping
    public ResponseEntity<List<AuditLogResponse>> getAll() {
        return ResponseEntity.ok(auditLogRepository.findAllByOrderByTimestampDesc().stream()
                .map(AuditLogResponse::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/entity/{entityType}/{entityId}")
    public ResponseEntity<List<AuditLogResponse>> getForEntity(@PathVariable String entityType,
                                                                  @PathVariable String entityId) {
        return ResponseEntity.ok(auditLogRepository
                .findByEntityTypeAndEntityIdOrderByTimestampDesc(entityType, entityId).stream()
                .map(AuditLogResponse::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<AuditLogResponse>> getForEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(auditLogRepository.findByPerformedByIdOrderByTimestampDesc(employeeId).stream()
                .map(AuditLogResponse::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/action/{action}")
    public ResponseEntity<List<AuditLogResponse>> getByAction(@PathVariable AuditAction action) {
        return ResponseEntity.ok(auditLogRepository.findByActionOrderByTimestampDesc(action).stream()
                .map(AuditLogResponse::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<AuditLogResponse>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(auditLogRepository.findByDateRange(from, to).stream()
                .map(AuditLogResponse::fromEntity).collect(Collectors.toList()));
    }
}