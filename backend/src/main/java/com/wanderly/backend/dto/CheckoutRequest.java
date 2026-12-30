package com.wanderly.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CheckoutRequest(
        @NotEmpty(message = "At least one booking ID is required for checkout")
        List<@NotBlank(message = "Booking ID must not be blank") String> bookingIds,

        @Email(message = "Email must be a valid email address")
        @Size(max = 200, message = "Email must not exceed 200 characters")
        String email
) {
}
