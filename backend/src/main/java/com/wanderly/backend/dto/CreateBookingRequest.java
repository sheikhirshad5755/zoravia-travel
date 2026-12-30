package com.wanderly.backend.dto;

import com.wanderly.backend.model.SearchTab;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateBookingRequest(
        @NotBlank(message = "Destination name is required")
        @Size(max = 150, message = "Destination name must not exceed 150 characters")
        String destinationName,

        @NotBlank(message = "Location is required")
        @Size(max = 200, message = "Location must not exceed 200 characters")
        String location,

        @NotNull(message = "Booking type is required")
        SearchTab type,

        @NotBlank(message = "Travel date is required")
        @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}", message = "Date must be in YYYY-MM-DD format")
        String date,

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        @Max(value = 50, message = "Quantity must not exceed 50")
        Integer quantity,

        @NotBlank(message = "Travelers summary is required")
        @Size(max = 120, message = "Travelers summary must not exceed 120 characters")
        String travelers,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        BigDecimal price,

        @Size(max = 100)
        String destinationId,

        @Email(message = "Customer email must be a valid email address")
        @Size(max = 200)
        String customerEmail
) {
    public CreateBookingRequest(
            String destinationName,
            String location,
            SearchTab type,
            String date,
            Integer quantity,
            String travelers,
            BigDecimal price
    ) {
        this(destinationName, location, type, date, quantity, travelers, price, null, null);
    }
}
