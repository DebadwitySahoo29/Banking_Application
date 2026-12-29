package com.example.bank.entity;

import com.example.bank.enums.AuditAction;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AuditAction action;

    // e.g. "Customer", "Account", "Transaction" — what type of entity this action relates to
    @Column(nullable = false)
    private String entityType;

    // id of that entity, stored as string so it can hold account numbers, ids, etc.
    private String entityId;

    // Human-readable description, e.g. "Account created by Amit at 10:30 AM"
    @Column(nullable = false, length = 500)
    private String description;

    // Employee who performed the action (nullable only for system-triggered actions)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "performed_by")
    private Employee performedBy;

    @Column(updatable = false)
    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        this.timestamp = LocalDateTime.now();
    }
}