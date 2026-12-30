package com.wanderly.backend.controller;

import com.google.firebase.FirebaseApp;
import com.wanderly.backend.dto.HealthResponse;
import com.wanderly.backend.repository.BookingRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final BookingRepository bookingRepository;

    public HealthController(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @GetMapping("/health")
    public HealthResponse health() {
        return new HealthResponse(
                "UP",
                bookingRepository.getStorageMode(),
                !FirebaseApp.getApps().isEmpty()
        );
    }
}
