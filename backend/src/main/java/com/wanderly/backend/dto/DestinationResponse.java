package com.wanderly.backend.dto;

import com.wanderly.backend.model.Destination;

import java.math.BigDecimal;
import java.util.List;

public record DestinationResponse(
        String id,
        String name,
        String location,
        BigDecimal price,
        String tag,
        String imageUrl,
        String description,
        String duration,
        double rating,
        int reviews,
        List<String> highlights,
        boolean active,
        String createdAt,
        String updatedAt
) {
    public static DestinationResponse from(Destination d) {
        return new DestinationResponse(
                d.getId(), d.getName(), d.getLocation(), d.getPrice(), d.getTag(),
                d.getImageUrl(), d.getDescription(), d.getDuration(), d.getRating(),
                d.getReviews(), d.getHighlights(), d.isActive(), d.getCreatedAt(), d.getUpdatedAt()
        );
    }
}
