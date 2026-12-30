package com.wanderly.backend.repository;

import com.wanderly.backend.model.Destination;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
@Profile("!firestore")
public class InMemoryDestinationRepository implements DestinationRepository {

    private final Map<String, Destination> store = new ConcurrentHashMap<>();

    public InMemoryDestinationRepository(
            @Value("${wanderly.storage.seed-sample-data:true}") boolean seedSampleData
    ) {
        if (seedSampleData) {
            seedDefaults();
        }
    }

    private void seedDefaults() {
        String now = "2026-06-01T00:00:00Z";
        store.put("dest-thailand", new Destination(
                "dest-thailand", "Thailand", "Phuket", new BigDecimal("699.00"), "Bestseller",
                "https://images.unsplash.com/photo-1528181304800-2f170249e240?w=800&auto=format&fit=crop&q=80",
                "Experience the ultimate tropical paradise in Phuket, Thailand. Relax on spectacular white sandy beaches, explore scenic limestone karst cliffs, and enjoy vibrant local markets.",
                "6 Days / 5 Nights", 4.8, 1240,
                List.of("Roundtrip Flights Included", "4-Star Beachfront Resort", "Islands Speedboat Tour", "Daily Breakfast Buffet", "Engaging Local Guide"),
                true, now, now
        ));
        store.put("dest-france", new Destination(
                "dest-france", "France", "Paris", new BigDecimal("799.00"), "Popular",
                "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
                "Immerse yourself in the world capital of romance, art, and high fashion with historical boulevards, museums, and iconic Eiffel Tower views.",
                "5 Days / 4 Nights", 4.9, 980,
                List.of("Central Boutique Hotel Stay", "Louvre Museum Priority Entry", "Eiffel Tower Access at Sunset", "Romantic Seine River Cruise", "Fresh Croissants Baking Class"),
                true, now, now
        ));
        store.put("dest-bali", new Destination(
                "dest-bali", "Bali, Indonesia", "Ubud", new BigDecimal("599.00"), "Trending",
                "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop&q=80",
                "Escape to Ubud, the spiritual and cultural heart of Bali, surrounded by cascading green rice terraces, sacred forests, and ancient temples.",
                "7 Days / 6 Nights", 4.7, 1510,
                List.of("Luxury Private Villa & Pool", "Sacred Monkey Forest Safari", "Traditional Herbal Spa Massage", "Tegallalang Rice Terrace Swing", "Yoga & Wellness Session"),
                true, now, now
        ));
        store.put("dest-dubai", new Destination(
                "dest-dubai", "Dubai, UAE", "Dubai", new BigDecimal("899.00"), "Bestseller",
                "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&auto=format&fit=crop&q=80",
                "Uncover the dazzling crown jewel of the Middle East blending futuristic architecture with rich desert traditions.",
                "5 Days / 4 Nights", 4.9, 860,
                List.of("5-Star Luxury Resort Stay", "Burj Khalifa Observation Deck", "Desert Dunes 4x4 Jeep Safari", "Mega Mall Shopping Voucher", "Fountain Show Dinner Cruise"),
                true, now, now
        ));
    }

    @Override
    public List<Destination> findAll() {
        return store.values().stream()
                .map(Destination::copy)
                .sorted(Comparator.comparing(Destination::getName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Override
    public List<Destination> findActive() {
        return store.values().stream()
                .filter(Destination::isActive)
                .map(Destination::copy)
                .sorted(Comparator.comparing(Destination::getName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Override
    public Optional<Destination> findById(String id) {
        Destination dest = store.get(id);
        return dest == null ? Optional.empty() : Optional.of(dest.copy());
    }

    @Override
    public Destination save(Destination destination) {
        Destination copy = destination.copy();
        store.put(copy.getId(), copy);
        return copy.copy();
    }

    @Override
    public boolean deleteById(String id) {
        return store.remove(id) != null;
    }
}
