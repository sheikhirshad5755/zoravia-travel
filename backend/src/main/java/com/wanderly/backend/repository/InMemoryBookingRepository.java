package com.wanderly.backend.repository;

import com.wanderly.backend.exception.BookingConflictException;
import com.wanderly.backend.exception.BookingNotFoundException;
import com.wanderly.backend.model.Booking;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.model.SearchTab;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
@Profile("!firestore")
public class InMemoryBookingRepository implements BookingRepository {

    private static final Logger log = LoggerFactory.getLogger(InMemoryBookingRepository.class);

    private final Map<String, Booking> store = new ConcurrentHashMap<>();

    public InMemoryBookingRepository(
            @Value("${wanderly.storage.seed-sample-data:true}") boolean seedSampleData
    ) {
        if (seedSampleData) {
            seedDefaults();
            log.info("InMemoryBookingRepository initialized with {} sample bookings (local fallback mode).", store.size());
        } else {
            log.info("InMemoryBookingRepository initialized empty (local fallback mode).");
        }
    }

    private void seedDefaults() {
        Booking paris = new Booking(
                "book-initial-1",
                "Romantic 5-Day Paris Escapade",
                "Paris, France (CDG)",
                SearchTab.PACKAGES,
                "2026-07-14",
                2,
                "2 Adults",
                new BigDecimal("1598.00"),
                BookingStatus.CONFIRMED,
                "2026-06-19T02:00:00Z"
        );
        Booking bali = new Booking(
                "book-initial-2",
                "Ubud Hanging Gardens Eco-Resort",
                "Ubud, Bali, Indonesia (DPS)",
                SearchTab.HOTELS,
                "2026-08-01",
                3,
                "2 Adults, 1 Child",
                new BigDecimal("735.00"),
                BookingStatus.PENDING,
                "2026-06-19T02:15:00Z"
        );
        store.put(paris.getId(), paris);
        store.put(bali.getId(), bali);
    }

    @Override
    public List<Booking> findAll() {
        return store.values().stream()
                .map(Booking::copy)
                .sorted(Comparator.comparing(Booking::getCreatedAt).reversed())
                .toList();
    }

    @Override
    public Optional<Booking> findById(String id) {
        Booking found = store.get(id);
        return found == null ? Optional.empty() : Optional.of(found.copy());
    }

    @Override
    public Booking save(Booking booking) {
        Booking copy = booking.copy();
        store.put(copy.getId(), copy);
        return copy.copy();
    }

    @Override
    public boolean deleteById(String id) {
        return store.remove(id) != null;
    }

    @Override
    public synchronized List<Booking> confirmByIds(List<String> ids) {
        List<Booking> targets = new ArrayList<>(ids.size());
        for (String id : ids) {
            Booking booking = store.get(id);
            if (booking == null) {
                throw new BookingNotFoundException(id);
            }
            if (booking.getStatus() == BookingStatus.CONFIRMED) {
                throw new BookingConflictException("Booking '" + id + "' is already confirmed.");
            }
            if (booking.getStatus() == BookingStatus.CANCELLED) {
                throw new BookingConflictException("Cancelled booking '" + id + "' cannot be checked out.");
            }
            targets.add(booking);
        }

        List<Booking> confirmed = new ArrayList<>(targets.size());
        String now = java.time.Instant.now().toString();
        for (Booking booking : targets) {
            booking.setStatus(BookingStatus.CONFIRMED);
            booking.setPaidAt(now);
            booking.setUpdatedAt(now);
            confirmed.add(booking.copy());
        }
        return confirmed;
    }

    @Override
    public String getStorageMode() {
        return "in-memory";
    }
}
