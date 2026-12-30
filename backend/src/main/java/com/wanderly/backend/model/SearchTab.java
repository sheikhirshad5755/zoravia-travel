package com.wanderly.backend.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import java.util.Arrays;

public enum SearchTab {
    FLIGHTS("flights"),
    HOTELS("hotels"),
    TOURS("tours"),
    PACKAGES("packages");

    private final String value;

    SearchTab(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static SearchTab fromValue(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new IllegalArgumentException("Booking type must not be blank");
        }
        return Arrays.stream(values())
                .filter(tab -> tab.value.equalsIgnoreCase(raw.trim()) || tab.name().equalsIgnoreCase(raw.trim()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid booking type '" + raw + "'. Expected one of: flights, hotels, tours, packages"
                ));
    }
}
