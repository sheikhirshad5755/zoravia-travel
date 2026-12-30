package com.wanderly.backend.dto;

import java.util.List;

public record CheckoutResponse(
        String message,
        String recipientEmail,
        List<String> confirmedBookingIds,
        CheckoutSummaryResponse summary,
        List<BookingResponse> bookings
) {
}
