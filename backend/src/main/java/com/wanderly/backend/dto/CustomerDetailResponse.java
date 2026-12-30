package com.wanderly.backend.dto;

import java.util.List;

public record CustomerDetailResponse(
        CustomerSummaryResponse customer,
        List<BookingResponse> bookings
) {
}
