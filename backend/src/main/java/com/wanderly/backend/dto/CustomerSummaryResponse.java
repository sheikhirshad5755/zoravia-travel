package com.wanderly.backend.dto;

import java.math.BigDecimal;

public record CustomerSummaryResponse(
        String id,
        String email,
        int totalBookings,
        int confirmedBookings,
        int pendingBookings,
        int cancelledBookings,
        BigDecimal lifetimeSpend,
        String firstBookingAt,
        String lastBookingAt
) {
}
