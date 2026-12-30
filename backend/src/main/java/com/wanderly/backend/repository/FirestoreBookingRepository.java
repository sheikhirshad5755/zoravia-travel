package com.wanderly.backend.repository;

import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.wanderly.backend.exception.BookingConflictException;
import com.wanderly.backend.exception.BookingNotFoundException;
import com.wanderly.backend.exception.BookingStorageException;
import com.wanderly.backend.model.Booking;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.model.SearchTab;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

@Repository
@Profile("firestore")
public class FirestoreBookingRepository implements BookingRepository {

    private final Firestore firestore;
    private final String collectionName;

    public FirestoreBookingRepository(
            Firestore firestore,
            @Value("${firebase.bookings-collection:bookings}") String collectionName
    ) {
        this.firestore = firestore;
        this.collectionName = collectionName;
    }

    private CollectionReference collection() {
        return firestore.collection(collectionName);
    }

    @Override
    public List<Booking> findAll() {
        try {
            List<QueryDocumentSnapshot> docs = collection()
                    .orderBy("createdAt", Query.Direction.DESCENDING)
                    .get()
                    .get()
                    .getDocuments();
            return docs.stream().map(this::fromDocument).toList();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while fetching bookings from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to fetch bookings from Firestore", e.getCause());
        }
    }

    @Override
    public Optional<Booking> findById(String id) {
        try {
            DocumentSnapshot snapshot = collection().document(id).get().get();
            if (!snapshot.exists()) {
                return Optional.empty();
            }
            return Optional.of(fromDocument(snapshot));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while fetching booking " + id + " from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to fetch booking " + id + " from Firestore", e.getCause());
        }
    }

    @Override
    public Booking save(Booking booking) {
        try {
            collection().document(booking.getId()).set(toMap(booking)).get();
            return booking.copy();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while saving booking to Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to save booking to Firestore", e.getCause());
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
            throw new BookingStorageException("Interrupted while deleting booking " + id + " from Firestore", e);
        } catch (ExecutionException e) {
            throw new BookingStorageException("Failed to delete booking " + id + " from Firestore", e.getCause());
        }
    }

    @Override
    public List<Booking> confirmByIds(List<String> ids) {
        try {
            return firestore.runTransaction(transaction -> {
                List<DocumentReference> refs = ids.stream()
                        .map(id -> collection().document(id))
                        .toList();

                List<DocumentSnapshot> snapshots = new ArrayList<>(refs.size());
                for (DocumentReference ref : refs) {
                    DocumentSnapshot snapshot = transaction.get(ref).get();
                    if (!snapshot.exists()) {
                        throw new BookingNotFoundException(ref.getId());
                    }
                    snapshots.add(snapshot);
                }

                List<Booking> confirmed = new ArrayList<>(snapshots.size());
                String now = java.time.Instant.now().toString();
                for (int i = 0; i < snapshots.size(); i++) {
                    Booking booking = fromDocument(snapshots.get(i));
                    if (booking.getStatus() == BookingStatus.CONFIRMED) {
                        throw new BookingConflictException("Booking '" + booking.getId() + "' is already confirmed.");
                    }
                    if (booking.getStatus() == BookingStatus.CANCELLED) {
                        throw new BookingConflictException("Cancelled booking '" + booking.getId() + "' cannot be checked out.");
                    }
                    transaction.update(
                            refs.get(i),
                            "status", BookingStatus.CONFIRMED.getValue(),
                            "paidAt", now,
                            "updatedAt", now
                    );
                    booking.setStatus(BookingStatus.CONFIRMED);
                    booking.setPaidAt(now);
                    booking.setUpdatedAt(now);
                    confirmed.add(booking);
                }
                return confirmed;
            }).get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BookingStorageException("Interrupted while confirming bookings in Firestore", e);
        } catch (ExecutionException e) {
            Throwable cause = e.getCause();
            if (cause instanceof BookingNotFoundException notFound) {
                throw notFound;
            }
            if (cause instanceof BookingConflictException conflict) {
                throw conflict;
            }
            throw new BookingStorageException("Failed to confirm bookings in Firestore", cause);
        }
    }

    @Override
    public String getStorageMode() {
        return "firestore";
    }

    private Map<String, Object> toMap(Booking booking) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", booking.getId());
        data.put("destinationName", booking.getDestinationName());
        data.put("location", booking.getLocation());
        data.put("type", booking.getType().getValue());
        data.put("date", booking.getDate());
        data.put("quantity", booking.getQuantity());
        data.put("travelers", booking.getTravelers());
        data.put("price", booking.getPrice().setScale(2, RoundingMode.HALF_UP).doubleValue());
        data.put("status", booking.getStatus().getValue());
        data.put("createdAt", booking.getCreatedAt());
        if (booking.getDestinationId() != null) data.put("destinationId", booking.getDestinationId());
        if (booking.getCustomerId() != null) data.put("customerId", booking.getCustomerId());
        if (booking.getCustomerEmail() != null) data.put("customerEmail", booking.getCustomerEmail());
        if (booking.getTaxAmount() != null) data.put("taxAmount", booking.getTaxAmount().setScale(2, RoundingMode.HALF_UP).doubleValue());
        if (booking.getTotalAmount() != null) data.put("totalAmount", booking.getTotalAmount().setScale(2, RoundingMode.HALF_UP).doubleValue());
        if (booking.getPaidAt() != null) data.put("paidAt", booking.getPaidAt());
        if (booking.getUpdatedAt() != null) data.put("updatedAt", booking.getUpdatedAt());
        if (booking.getPricingSource() != null) data.put("pricingSource", booking.getPricingSource());
        return data;
    }

    private Booking fromDocument(DocumentSnapshot doc) {
        String id = doc.getString("id") != null ? doc.getString("id") : doc.getId();
        Object rawQuantity = doc.get("quantity");
        int quantity = rawQuantity instanceof Number n ? n.intValue() : 1;
        BigDecimal price = readBigDecimal(doc.get("price"));

        Booking booking = new Booking(
                id,
                doc.getString("destinationName"),
                doc.getString("location"),
                SearchTab.fromValue(doc.getString("type")),
                doc.getString("date"),
                quantity,
                doc.getString("travelers"),
                price,
                BookingStatus.fromValue(doc.getString("status")),
                doc.getString("createdAt")
        );
        booking.setDestinationId(doc.getString("destinationId"));
        booking.setCustomerId(doc.getString("customerId"));
        booking.setCustomerEmail(doc.getString("customerEmail"));
        if (doc.get("taxAmount") != null) booking.setTaxAmount(readBigDecimal(doc.get("taxAmount")));
        if (doc.get("totalAmount") != null) booking.setTotalAmount(readBigDecimal(doc.get("totalAmount")));
        booking.setPaidAt(doc.getString("paidAt"));
        booking.setUpdatedAt(doc.getString("updatedAt"));
        booking.setPricingSource(doc.getString("pricingSource"));
        return booking;
    }

    private BigDecimal readBigDecimal(Object raw) {
        if (raw instanceof Number number) {
            return BigDecimal.valueOf(number.doubleValue()).setScale(2, RoundingMode.HALF_UP);
        }
        return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    }
}
