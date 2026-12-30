package com.wanderly.backend.repository;

import com.wanderly.backend.model.AuditLogEntry;

import java.util.List;

public interface AuditLogRepository {

    AuditLogEntry save(AuditLogEntry entry);

    List<AuditLogEntry> findRecent(int limit);
}
