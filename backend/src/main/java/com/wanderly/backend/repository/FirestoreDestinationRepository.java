package com.wanderly.backend.repository;

import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.wanderly.backend.exception.BookingStorageException;
import com.wanderly.backend.model.Destination;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

@Repository
@Profile("firestore")
public class FirestoreDestinationRepository implements DestinationRepository {

    private final Firestore firestore;
    private final String collectionName;

    public FirestoreDestinationRepository(
            Firestore firestore,
            @Value("${firebase.destinations-collection:destinations}") String collectionName
    ) {
        this.firestore = firestore;
        this.collectionName = collectionName;
    }

    private CollectionReference collection() {
        return firestore.collection(collectionName);
    }

    @Override
    public List<Destination> findAll() {
        try {
            List<QueryDocumentSnapshot> docs = collection().get().get().getDocuments();
            return docs.stream()
                    .map(this::fromDocument)
                    .sorted(Comparator.comparing(Destination::getName, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                    .toList();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while fetching destinations from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to fetch destinations from Firestore", e.getCause());
        }
    }

    @Override
    public List<Destination> findActive() {
        try {
            List<QueryDocumentSnapshot> docs = collection()
                    .whereEqualTo("active", true)
                    .get()
                    .get()
                    .getDocuments();
            return docs.stream()
                    .map(this::fromDocument)
                    .sorted(Comparator.comparing(Destination::getName, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                    .toList();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while fetching active destinations from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to fetch active destinations from Firestore", e.getCause());
        }
    }

    @Override
    public Optional<Destination> findById(String id) {
        try {
            DocumentSnapshot doc = collection().document(id).get().get();
            if (!doc.exists()) {
                return Optional.empty();
            }
            return Optional.of(fromDocument(doc));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while fetching destination from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to fetch destination from Firestore", e.getCause());
        }
    }

    @Override
    public Destination save(Destination destination) {
        try {
            collection().document(destination.getId()).set(toMap(destination)).get();
            return destination.copy();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while saving destination to Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to save destination to Firestore", e.getCause());
        }
    }

    @Override
    public boolean deleteById(String id) {
        try {
            DocumentReference ref = collection().document(id);
            DocumentSnapshot snapshot = ref.get().get();
            if (!snapshot.exists()) {
                return false;
            }
            ref.delete().get();
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while deleting destination from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to delete destination from Firestore", e.getCause());
        }
    }

    private Map<String, Object> toMap(Destination d) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", d.getId());
        data.put("name", d.getName());
        data.put("location", d.getLocation());
        data.put("price", d.getPrice().setScale(2, RoundingMode.HALF_UP).doubleValue());
        data.put("tag", d.getTag());
        data.put("imageUrl", d.getImageUrl());
        data.put("description", d.getDescription());
        data.put("duration", d.getDuration());
        data.put("rating", d.getRating());
        data.put("reviews", d.getReviews());
        data.put("highlights", d.getHighlights());
        data.put("active", d.isActive());
        data.put("createdAt", d.getCreatedAt());
        data.put("updatedAt", d.getUpdatedAt());
        return data;
    }

    @SuppressWarnings("unchecked")
    private Destination fromDocument(DocumentSnapshot doc) {
        String id = doc.getString("id") != null ? doc.getString("id") : doc.getId();
        BigDecimal price = readBigDecimal(doc.get("price"));
        double rating = readDouble(doc.get("rating"), 4.8);
        int reviews = readInt(doc.get("reviews"), 0);
        Object highlightsObj = doc.get("highlights");
        List<String> highlights = highlightsObj instanceof List<?> list
                ? list.stream().map(String::valueOf).toList()
                : List.of();
        Boolean active = doc.getBoolean("active");

        return new Destination(
                id,
                doc.getString("name"),
                doc.getString("location"),
                price,
                doc.getString("tag") != null ? doc.getString("tag") : "Popular",
                doc.getString("imageUrl"),
                doc.getString("description"),
                doc.getString("duration"),
                rating,
                reviews,
                highlights,
                active == null || active,
                doc.getString("createdAt"),
                doc.getString("updatedAt")
        );
    }

    private BigDecimal readBigDecimal(Object raw) {
        if (raw instanceof Number number) {
            return BigDecimal.valueOf(number.doubleValue()).setScale(2, RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    }

    private double readDouble(Object raw, double fallback) {
        return raw instanceof Number number ? number.doubleValue() : fallback;
    }

    private int readInt(Object raw, int fallback) {
        return raw instanceof Number number ? number.intValue() : fallback;
    }
}
