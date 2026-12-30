package com.wanderly.backend.controller;

import com.wanderly.backend.dto.BookingResponse;
import com.wanderly.backend.dto.UpdateBookingStatusRequest;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.model.SearchTab;
import com.wanderly.backend.security.FirebasePrincipal;
import com.wanderly.backend.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/bookings")
public class AdminBookingController {

    private final BookingService bookingService;

    public AdminBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<BookingResponse> listBookings(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type
    ) {
        BookingStatus parsedStatus = (status != null && !status.isBlank() && !"all".equalsIgnoreCase(status))
                ? BookingStatus.fromValue(status)
                : null;
        SearchTab parsedType = (type != null && !type.isBlank() && !"all".equalsIgnoreCase(type))
                ? SearchTab.fromValue(type)
                : null;
        return bookingService.searchBookings(search, parsedStatus, parsedType);
    }

    @GetMapping("/{id}")
    public BookingResponse getBooking(@PathVariable String id) {
        return bookingService.getBookingById(id);
    }

    @PatchMapping("/{id}/status")
    public BookingResponse updateStatus(
            @PathVariable String id,
            @Valid @RequestBody UpdateBookingStatusRequest request,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        return bookingService.updateBookingStatus(id, request.status(), request.reason(), principal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(
            @PathVariable String id,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        bookingService.deleteBookingAsAdmin(id, principal);
        return ResponseEntity.noContent().build();
    }
}
