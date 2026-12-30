package com.wanderly.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardOverviewResponse(
        int totalBookings,
        int pendingBookings,
        int confirmedBookings,
        int cancelledBookings,
        BigDecimal netConfirmedRevenue,
        BigDecimal taxCollected,
        BigDecimal grossConfirmedRevenue,
        BigDecimal pendingValue,
        int totalDestinations,
        int totalCustomers,
        List<BookingResponse> recentBookings
) {
}
