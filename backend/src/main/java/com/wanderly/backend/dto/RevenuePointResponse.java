package com.wanderly.backend.dto;

import java.math.BigDecimal;

public record RevenuePointResponse(
        String period,
        int bookingCount,
        BigDecimal subtotal,
        BigDecimal taxAmount,
        BigDecimal grossRevenue
) {
}
