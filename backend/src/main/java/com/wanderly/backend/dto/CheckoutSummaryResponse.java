package com.wanderly.backend.dto;

import java.math.BigDecimal;

public record CheckoutSummaryResponse(
        int bookingCount,
        int pendingCount,
        int confirmedCount,
        BigDecimal subtotal,
        BigDecimal taxRate,
        BigDecimal taxAmount,
        BigDecimal totalAmount
) {
}
