package com.wanderly.backend.service;

import com.wanderly.backend.dto.DestinationRequest;
import com.wanderly.backend.dto.DestinationResponse;
import com.wanderly.backend.exception.ResourceNotFoundException;
import com.wanderly.backend.model.Destination;
import com.wanderly.backend.repository.DestinationRepository;
import com.wanderly.backend.security.FirebasePrincipal;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class DestinationService {

    private final DestinationRepository destinationRepository;
    private final AuditLogService auditLogService;

    public DestinationService(
            DestinationRepository destinationRepository,
            AuditLogService auditLogService
    ) {
        this.destinationRepository = destinationRepository;
        this.auditLogService = auditLogService;
    }

    public List<DestinationResponse> getActiveDestinations() {
        return destinationRepository.findActive().stream()
                .map(DestinationResponse::from)
                .toList();
    }

    public DestinationResponse getActiveDestinationById(String id) {
        Destination destination = destinationRepository.findById(id)
                .filter(Destination::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Destination not found with id: " + id));
        return DestinationResponse.from(destination);
    }

    public List<DestinationResponse> getAllDestinations() {
        return destinationRepository.findAll().stream()
                .map(DestinationResponse::from)
                .toList();
    }

    public DestinationResponse getDestinationById(String id) {
        Destination destination = destinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Destination not found with id: " + id));
        return DestinationResponse.from(destination);
    }

    public DestinationResponse createDestination(DestinationRequest request, FirebasePrincipal actor) {
        String id = "dest-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10);
        String now = Instant.now().toString();
        Destination destination = new Destination(
                id,
                request.name().trim(),
                request.location().trim(),
                request.price().setScale(2, RoundingMode.HALF_UP),
                request.tag().trim(),
                request.imageUrl().trim(),
                request.description().trim(),
                request.duration().trim(),
                request.rating() != null ? request.rating() : 4.8,
                request.reviews() != null ? request.reviews() : 0,
                normalizeHighlights(request.highlights()),
                request.active() == null || request.active(),
                now,
                now
        );
        Destination saved = destinationRepository.save(destination);
        auditLogService.record(
                actor,
                "DESTINATION_CREATED",
                "destination",
                saved.getId(),
                Map.of(),
                snapshot(saved),
                "Created destination " + saved.getName()
        );
        return DestinationResponse.from(saved);
    }

    public DestinationResponse updateDestination(String id, DestinationRequest request, FirebasePrincipal actor) {
        Destination existing = destinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Destination not found with id: " + id));
        Map<String, Object> before = snapshot(existing);

        existing.setName(request.name().trim());
        existing.setLocation(request.location().trim());
        existing.setPrice(request.price().setScale(2, RoundingMode.HALF_UP));
        existing.setTag(request.tag().trim());
        existing.setImageUrl(request.imageUrl().trim());
        existing.setDescription(request.description().trim());
        existing.setDuration(request.duration().trim());
        existing.setRating(request.rating() != null ? request.rating() : existing.getRating());
        existing.setReviews(request.reviews() != null ? request.reviews() : existing.getReviews());
        existing.setHighlights(normalizeHighlights(request.highlights()));
        if (request.active() != null) {
            existing.setActive(request.active());
        }
        existing.setUpdatedAt(Instant.now().toString());

        Destination saved = destinationRepository.save(existing);
        auditLogService.record(
                actor,
                "DESTINATION_UPDATED",
                "destination",
                saved.getId(),
                before,
                snapshot(saved),
                "Updated destination " + saved.getName()
        );
        return DestinationResponse.from(saved);
    }

    public void deleteDestination(String id, FirebasePrincipal actor) {
        Destination existing = destinationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Destination not found with id: " + id));
        destinationRepository.deleteById(id);
        auditLogService.record(
                actor,
                "DESTINATION_DELETED",
                "destination",
                id,
                snapshot(existing),
                Map.of(),
                "Deleted destination " + existing.getName()
        );
    }

    private List<String> normalizeHighlights(List<String> raw) {
        if (raw == null) {
            return List.of();
        }
        return raw.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    private Map<String, Object> snapshot(Destination d) {
        return Map.of(
                "name", d.getName(),
                "location", d.getLocation(),
                "price", d.getPrice().setScale(2, RoundingMode.HALF_UP).toPlainString(),
                "tag", d.getTag(),
                "active", d.isActive()
        );
    }
}
