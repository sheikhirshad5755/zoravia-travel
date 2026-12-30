package com.wanderly.backend.dto;

import com.wanderly.backend.model.BookingStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateBookingStatusRequest(
        @NotNull(message = "Status is required")
        BookingStatus status,

        @Size(max = 300, message = "Reason must not exceed 300 characters")
        String reason
) {
}
