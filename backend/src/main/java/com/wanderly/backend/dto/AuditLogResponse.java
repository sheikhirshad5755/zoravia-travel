package com.wanderly.backend.dto;

import com.wanderly.backend.model.AuditLogEntry;

import java.util.Map;

public record AuditLogResponse(
        String id,
        String actorUid,
        String actorEmail,
        String action,
        String targetType,
        String targetId,
        Map<String, Object> before,
        Map<String, Object> after,
        String reason,
        String timestamp
) {
    public static AuditLogResponse from(AuditLogEntry e) {
        return new AuditLogResponse(
                e.getId(), e.getActorUid(), e.getActorEmail(), e.getAction(),
                e.getTargetType(), e.getTargetId(), e.getBefore(), e.getAfter(),
                e.getReason(), e.getTimestamp()
        );
    }
}
