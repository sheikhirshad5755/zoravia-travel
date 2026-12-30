package com.wanderly.backend.repository;

import com.wanderly.backend.model.AuditLogEntry;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Repository
@Profile("!firestore")
public class InMemoryAuditLogRepository implements AuditLogRepository {

    private final Map<String, AuditLogEntry> store = new ConcurrentHashMap<>();

    @Override
    public AuditLogEntry save(AuditLogEntry entry) {
        store.put(entry.getId(), entry);
        return entry;
    }

    @Override
    public List<AuditLogEntry> findRecent(int limit) {
        return store.values().stream()
                .sorted(Comparator.comparing(AuditLogEntry::getTimestamp).reversed())
                .limit(limit)
                .toList();
    }
}
