package com.wanderly.backend.service;

import com.wanderly.backend.dto.AuditLogResponse;
import com.wanderly.backend.model.AuditLogEntry;
import com.wanderly.backend.repository.AuditLogRepository;
import com.wanderly.backend.security.FirebasePrincipal;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void record(
            FirebasePrincipal actor,
            String action,
            String targetType,
            String targetId,
            Map<String, Object> before,
            Map<String, Object> after,
            String reason
    ) {
        String id = "audit-" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
        AuditLogEntry entry = new AuditLogEntry(
                id,
                actor != null ? actor.uid() : "system",
                actor != null ? actor.email() : "system",
                action,
                targetType,
                targetId,
                before != null ? before : Map.of(),
                after != null ? after : Map.of(),
                reason != null ? reason.trim() : "",
                Instant.now().toString()
        );
        auditLogRepository.save(entry);
    }

    public List<AuditLogResponse> getRecent(int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 200));
        return auditLogRepository.findRecent(safeLimit).stream()
                .map(AuditLogResponse::from)
                .toList();
    }
}
