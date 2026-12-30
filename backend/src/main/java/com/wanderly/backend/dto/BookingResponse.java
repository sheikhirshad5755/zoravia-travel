package com.wanderly.backend.dto;

import com.wanderly.backend.model.Booking;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.model.SearchTab;

import java.math.BigDecimal;

public record BookingResponse(
        String id,
        String destinationName,
        String location,
        SearchTab type,
        String date,
        int quantity,
        String travelers,
        BigDecimal price,
        BookingStatus status,
        String createdAt,
        String destinationId,
        String customerEmail,
        BigDecimal taxAmount,
        BigDecimal totalAmount,
        String paidAt,
        String updatedAt,
        String pricingSource
) {
    public static BookingResponse from(Booking booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getDestinationName(),
                booking.getLocation(),
                booking.getType(),
                booking.getDate(),
                booking.getQuantity(),
                booking.getTravelers(),
                booking.getPrice(),
                booking.getStatus(),
                booking.getCreatedAt(),
                booking.getDestinationId(),
                booking.getCustomerEmail(),
                booking.getTaxAmount(),
                booking.getTotalAmount(),
                booking.getPaidAt(),
                booking.getUpdatedAt(),
                booking.getPricingSource()
        );
    }
}
