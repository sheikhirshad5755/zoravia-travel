package com.wanderly.backend.service;

import com.wanderly.backend.dto.BookingResponse;
import com.wanderly.backend.dto.CheckoutRequest;
import com.wanderly.backend.dto.CheckoutResponse;
import com.wanderly.backend.dto.CheckoutSummaryResponse;
import com.wanderly.backend.dto.CreateBookingRequest;
import com.wanderly.backend.exception.BookingConflictException;
import com.wanderly.backend.exception.BookingNotFoundException;
import com.wanderly.backend.exception.EmptyCartException;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.model.SearchTab;
import com.wanderly.backend.repository.InMemoryBookingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BookingServiceTest {

    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        bookingService = new BookingService(new InMemoryBookingRepository(false), new BigDecimal("0.07"));
    }

    @Test
    void createBookingSetsPendingStatusAndCalculatesTotals() {
        CreateBookingRequest request = new CreateBookingRequest(
                "Thailand All-Inclusive Holiday",
                "Phuket, Thailand",
                SearchTab.PACKAGES,
                "2026-06-25",
                2,
                "2 Adults",
                new BigDecimal("1398")
        );

        BookingResponse created = bookingService.createBooking(request);

        assertNotNull(created.id());
        assertEquals(BookingStatus.PENDING, created.status());
        assertEquals(new BigDecimal("1398.00"), created.price());
        assertNotNull(created.createdAt());

        CheckoutSummaryResponse summary = bookingService.calculateSummary();
        assertEquals(1, summary.bookingCount());
        assertEquals(1, summary.pendingCount());
        assertEquals(0, summary.confirmedCount());
        assertEquals(new BigDecimal("1398.00"), summary.subtotal());
        assertEquals(new BigDecimal("97.86"), summary.taxAmount());
        assertEquals(new BigDecimal("1495.86"), summary.totalAmount());
    }

    @Test
    void createBookingRejectsInvalidCalendarDate() {
        CreateBookingRequest request = new CreateBookingRequest(
                "Paris Escape",
                "Paris, France",
                SearchTab.PACKAGES,
                "2026-02-30",
                2,
                "2 Adults",
                new BigDecimal("799")
        );

        assertThrows(IllegalArgumentException.class, () -> bookingService.createBooking(request));
    }

    @Test
    void confirmBookingTransitionsStatusAndRejectsDoubleConfirm() {
        BookingResponse created = bookingService.createBooking(sampleRequest());

        BookingResponse confirmed = bookingService.confirmBooking(created.id());
        assertEquals(BookingStatus.CONFIRMED, confirmed.status());

        assertThrows(BookingConflictException.class, () -> bookingService.confirmBooking(created.id()));
    }

    @Test
    void confirmOrDeleteMissingBookingThrowsNotFound() {
        assertThrows(BookingNotFoundException.class, () -> bookingService.confirmBooking("missing-id"));
        assertThrows(BookingNotFoundException.class, () -> bookingService.deleteBooking("missing-id"));
    }

    @Test
    void deleteBookingRemovesRecord() {
        BookingResponse created = bookingService.createBooking(sampleRequest());
        bookingService.deleteBooking(created.id());

        List<BookingResponse> remaining = bookingService.getAllBookings();
        assertTrue(remaining.isEmpty());
    }

    @Test
    void checkoutConfirmsOnlySelectedPendingBookingsAndValidatesErrors() {
        assertThrows(EmptyCartException.class, () -> bookingService.checkout(new CheckoutRequest(List.of(), "test@example.com")));
        assertThrows(IllegalArgumentException.class, () -> bookingService.checkout(new CheckoutRequest(List.of("   "), "test@example.com")));

        BookingResponse first = bookingService.createBooking(sampleRequest());
        BookingResponse second = bookingService.createBooking(new CreateBookingRequest(
                "Emirates EK-202",
                "NYC (JFK) to Dubai (DXB)",
                SearchTab.FLIGHTS,
                "2026-09-10",
                1,
                "1 Adult",
                new BigDecimal("950.00")
        ));

        // Checkout with only the first booking (with duplicate ID to test deduplication)
        CheckoutResponse response = bookingService.checkout(
                new CheckoutRequest(List.of(first.id(), first.id()), "traveler@example.com")
        );

        assertEquals("traveler@example.com", response.recipientEmail());
        assertEquals(List.of(first.id()), response.confirmedBookingIds());
        assertEquals(1, response.bookings().size());
        assertEquals(1, response.summary().bookingCount());
        assertEquals(0, response.summary().pendingCount());
        assertEquals(1, response.summary().confirmedCount());
        assertEquals(new BigDecimal("1000.00"), response.summary().subtotal());
        assertEquals(new BigDecimal("70.00"), response.summary().taxAmount());
        assertEquals(new BigDecimal("1070.00"), response.summary().totalAmount());

        // Second booking must remain Pending
        assertEquals(BookingStatus.PENDING, bookingService.getBookingById(second.id()).status());

        // Checking out an already-confirmed booking throws BookingConflictException
        assertThrows(BookingConflictException.class, () -> bookingService.checkout(
                new CheckoutRequest(List.of(first.id()), "traveler@example.com")
        ));

        // Checking out an unknown booking throws BookingNotFoundException
        assertThrows(BookingNotFoundException.class, () -> bookingService.checkout(
                new CheckoutRequest(List.of("does-not-exist"), "traveler@example.com")
        ));
    }

    private CreateBookingRequest sampleRequest() {
        return new CreateBookingRequest(
                "Ubud Eco-Resort",
                "Ubud, Bali",
                SearchTab.HOTELS,
                "2026-08-01",
                2,
                "2 Adults",
                new BigDecimal("1000.00")
        );
    }
}
