package com.wanderly.backend.repository;

import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.wanderly.backend.exception.BookingStorageException;
import com.wanderly.backend.model.AuditLogEntry;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;

@Repository
@Profile("firestore")
public class FirestoreAuditLogRepository implements AuditLogRepository {

    private final Firestore firestore;
    private final String collectionName;

    public FirestoreAuditLogRepository(
            Firestore firestore,
            @Value("${firebase.audit-logs-collection:audit_logs}") String collectionName
    ) {
        this.firestore = firestore;
        this.collectionName = collectionName;
    }

    private CollectionReference collection() {
        return firestore.collection(collectionName);
    }

    @Override
    public AuditLogEntry save(AuditLogEntry entry) {
        try {
            Map<String, Object> data = new HashMap<>();
            data.put("id", entry.getId());
            data.put("actorUid", entry.getActorUid());
            data.put("actorEmail", entry.getActorEmail());
            data.put("action", entry.getAction());
            data.put("targetType", entry.getTargetType());
            data.put("targetId", entry.getTargetId());
            data.put("before", entry.getBefore() != null ? entry.getBefore() : Map.of());
            data.put("after", entry.getAfter() != null ? entry.getAfter() : Map.of());
            data.put("reason", entry.getReason());
            data.put("timestamp", entry.getTimestamp());
            collection().document(entry.getId()).set(data).get();
            return entry;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while saving audit log to Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to save audit log to Firestore", e.getCause());
        }
    }

    @Override
    public List<AuditLogEntry> findRecent(int limit) {
        try {
            List<QueryDocumentSnapshot> docs = collection()
                    .orderBy("timestamp", Query.Direction.DESCENDING)
                    .limit(limit)
                    .get()
                    .get()
                    .getDocuments();
            return docs.stream().map(this::fromDocument).toList();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while fetching audit logs from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to fetch audit logs from Firestore", e.getCause());
        }
    }

    @SuppressWarnings("unchecked")
    private AuditLogEntry fromDocument(DocumentSnapshot doc) {
        Object before = doc.get("before");
        Object after = doc.get("after");
        return new AuditLogEntry(
                doc.getString("id") != null ? doc.getString("id") : doc.getId(),
                doc.getString("actorUid"),
                doc.getString("actorEmail"),
                doc.getString("action"),
                doc.getString("targetType"),
                doc.getString("targetId"),
                before instanceof Map<?, ?> map ? (Map<String, Object>) map : Map.of(),
                after instanceof Map<?, ?> map ? (Map<String, Object>) map : Map.of(),
                doc.getString("reason"),
                doc.getString("timestamp")
        );
    }
}
