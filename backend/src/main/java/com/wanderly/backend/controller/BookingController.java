package com.wanderly.backend.controller;

import com.wanderly.backend.dto.BookingResponse;
import com.wanderly.backend.dto.CheckoutRequest;
import com.wanderly.backend.dto.CheckoutResponse;
import com.wanderly.backend.dto.CheckoutSummaryResponse;
import com.wanderly.backend.dto.CreateBookingRequest;
import com.wanderly.backend.security.FirebasePrincipal;
import com.wanderly.backend.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<BookingResponse> getAllBookings(@AuthenticationPrincipal FirebasePrincipal principal) {
        return bookingService.getBookingsForCustomer(principal);
    }

    @GetMapping("/summary")
    public CheckoutSummaryResponse getCheckoutSummary(@AuthenticationPrincipal FirebasePrincipal principal) {
        return bookingService.calculateSummaryForCustomer(principal);
    }

    @GetMapping("/{id}")
    public BookingResponse getBookingById(
            @PathVariable String id,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        return bookingService.getBookingByIdForCustomer(id, principal);
    }

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody CreateBookingRequest request,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        BookingResponse created = bookingService.createBooking(request, principal);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/confirm")
    public BookingResponse confirmBooking(
            @PathVariable String id,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        return bookingService.confirmBookingForCustomer(id, principal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(
            @PathVariable String id,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        bookingService.deleteBookingForCustomer(id, principal);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/checkout")
    public CheckoutResponse checkout(
            @Valid @RequestBody CheckoutRequest request,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        return bookingService.checkoutForCustomer(request, principal);
    }
}
