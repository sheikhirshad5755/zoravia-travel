package com.wanderly.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record DestinationRequest(
        @NotBlank(message = "Destination name is required")
        @Size(max = 120)
        String name,

        @NotBlank(message = "Location is required")
        @Size(max = 160)
        String location,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        BigDecimal price,

        @NotBlank(message = "Tag is required")
        @Pattern(regexp = "Bestseller|Popular|Trending", message = "Tag must be Bestseller, Popular, or Trending")
        String tag,

        @NotBlank(message = "Image URL is required")
        @Pattern(regexp = "^https?://.+", message = "Image URL must start with http:// or https://")
        @Size(max = 500)
        String imageUrl,

        @NotBlank(message = "Description is required")
        @Size(max = 2000)
        String description,

        @NotBlank(message = "Duration is required")
        @Size(max = 80)
        String duration,

        @DecimalMin(value = "0.0")
        @DecimalMax(value = "5.0")
        Double rating,

        @Min(0)
        Integer reviews,

        List<@NotBlank @Size(max = 160) String> highlights,

        Boolean active
) {
}
