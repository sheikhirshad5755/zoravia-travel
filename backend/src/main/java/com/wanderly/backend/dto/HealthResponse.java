package com.wanderly.backend.dto;

public record HealthResponse(
        String status,
        String storageMode,
        boolean firebaseInitialized
) {
}
