package com.wanderly.backend.service;

import com.wanderly.backend.dto.BookingResponse;
import com.wanderly.backend.dto.CheckoutRequest;
import com.wanderly.backend.dto.CheckoutResponse;
import com.wanderly.backend.dto.CheckoutSummaryResponse;
import com.wanderly.backend.dto.CreateBookingRequest;
import com.wanderly.backend.exception.BookingAccessDeniedException;
import com.wanderly.backend.exception.BookingConflictException;
import com.wanderly.backend.exception.BookingNotFoundException;
import com.wanderly.backend.exception.EmptyCartException;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.model.SearchTab;
import com.wanderly.backend.repository.InMemoryBookingRepository;
import com.wanderly.backend.security.FirebasePrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BookingServiceTest {

    private static final FirebasePrincipal CUSTOMER_A =
            new FirebasePrincipal("uid-alice", "alice@example.com", Map.of());
    private static final FirebasePrincipal CUSTOMER_B =
            new FirebasePrincipal("uid-bob", "bob@example.com", Map.of());

    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        bookingService = new BookingService(new InMemoryBookingRepository(false), new BigDecimal("0.07"));
    }

    @Test
    void createBookingSetsPendingStatusVerifiedEmailAndCalculatesTotals() {
        CreateBookingRequest request = new CreateBookingRequest(
                "Thailand All-Inclusive Holiday",
                "Phuket, Thailand",
                SearchTab.PACKAGES,
                "2026-06-25",
                2,
                "2 Adults",
                new BigDecimal("1398"),
                null,
                "spoofed@evil.com"
        );

        BookingResponse created = bookingService.createBooking(request, CUSTOMER_A);

        assertNotNull(created.id());
        assertEquals(BookingStatus.PENDING, created.status());
        assertEquals("alice@example.com", created.customerEmail());
        assertEquals(new BigDecimal("1398.00"), created.price());
        assertNotNull(created.createdAt());

        CheckoutSummaryResponse summary = bookingService.calculateSummaryForCustomer(CUSTOMER_A);
        assertEquals(1, summary.bookingCount());
        assertEquals(1, summary.pendingCount());
        assertEquals(0, summary.confirmedCount());
        assertEquals(new BigDecimal("1398.00"), summary.subtotal());
        assertEquals(new BigDecimal("97.86"), summary.taxAmount());
        assertEquals(new BigDecimal("1495.86"), summary.totalAmount());

        // Another customer sees zero bookings and zero summary
        assertTrue(bookingService.getBookingsForCustomer(CUSTOMER_B).isEmpty());
        assertEquals(0, bookingService.calculateSummaryForCustomer(CUSTOMER_B).bookingCount());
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

        assertThrows(IllegalArgumentException.class, () -> bookingService.createBooking(request, CUSTOMER_A));
    }

    @Test
    void confirmBookingTransitionsStatusAndRejectsDoubleConfirm() {
        BookingResponse created = bookingService.createBooking(sampleRequest(), CUSTOMER_A);

        BookingResponse confirmed = bookingService.confirmBookingForCustomer(created.id(), CUSTOMER_A);
        assertEquals(BookingStatus.CONFIRMED, confirmed.status());

        assertThrows(BookingConflictException.class, () -> bookingService.confirmBookingForCustomer(created.id(), CUSTOMER_A));
    }

    @Test
    void otherCustomerCannotViewConfirmCheckoutOrDeleteBooking() {
        BookingResponse created = bookingService.createBooking(sampleRequest(), CUSTOMER_A);

        assertThrows(BookingAccessDeniedException.class,
                () -> bookingService.getBookingByIdForCustomer(created.id(), CUSTOMER_B));
        assertThrows(BookingAccessDeniedException.class,
                () -> bookingService.confirmBookingForCustomer(created.id(), CUSTOMER_B));
        assertThrows(BookingAccessDeniedException.class,
                () -> bookingService.deleteBookingForCustomer(created.id(), CUSTOMER_B));
        assertThrows(BookingAccessDeniedException.class,
                () -> bookingService.checkoutForCustomer(new CheckoutRequest(List.of(created.id()), "bob@example.com"), CUSTOMER_B));
    }

    @Test
    void confirmOrDeleteMissingBookingThrowsNotFound() {
        assertThrows(BookingNotFoundException.class, () -> bookingService.confirmBookingForCustomer("missing-id", CUSTOMER_A));
        assertThrows(BookingNotFoundException.class, () -> bookingService.deleteBookingForCustomer("missing-id", CUSTOMER_A));
    }

    @Test
    void deleteBookingRemovesRecord() {
        BookingResponse created = bookingService.createBooking(sampleRequest(), CUSTOMER_A);
        bookingService.deleteBookingForCustomer(created.id(), CUSTOMER_A);

        List<BookingResponse> remaining = bookingService.getBookingsForCustomer(CUSTOMER_A);
        assertTrue(remaining.isEmpty());
    }

    @Test
    void checkoutConfirmsOnlySelectedPendingBookingsUsingVerifiedEmail() {
        assertThrows(EmptyCartException.class,
                () -> bookingService.checkoutForCustomer(new CheckoutRequest(List.of(), "test@example.com"), CUSTOMER_A));
        assertThrows(IllegalArgumentException.class,
                () -> bookingService.checkoutForCustomer(new CheckoutRequest(List.of("   "), "test@example.com"), CUSTOMER_A));

        BookingResponse first = bookingService.createBooking(sampleRequest(), CUSTOMER_A);
        BookingResponse second = bookingService.createBooking(new CreateBookingRequest(
                "Emirates EK-202",
                "NYC (JFK) to Dubai (DXB)",
                SearchTab.FLIGHTS,
                "2026-09-10",
                1,
                "1 Adult",
                new BigDecimal("950.00")
        ), CUSTOMER_A);

        // Checkout with spoofed email -> response uses verified Firebase token email
        CheckoutResponse response = bookingService.checkoutForCustomer(
                new CheckoutRequest(List.of(first.id(), first.id()), "spoofed@evil.com"),
                CUSTOMER_A
        );

        assertEquals("alice@example.com", response.recipientEmail());
        assertEquals(List.of(first.id()), response.confirmedBookingIds());
        assertEquals(1, response.bookings().size());
        assertEquals(1, response.summary().bookingCount());
        assertEquals(0, response.summary().pendingCount());
        assertEquals(1, response.summary().confirmedCount());
        assertEquals(new BigDecimal("1000.00"), response.summary().subtotal());
        assertEquals(new BigDecimal("70.00"), response.summary().taxAmount());
        assertEquals(new BigDecimal("1070.00"), response.summary().totalAmount());

        // Second booking must remain Pending
        assertEquals(BookingStatus.PENDING, bookingService.getBookingByIdForCustomer(second.id(), CUSTOMER_A).status());

        // Checking out an already-confirmed booking throws BookingConflictException
        assertThrows(BookingConflictException.class, () -> bookingService.checkoutForCustomer(
                new CheckoutRequest(List.of(first.id()), "alice@example.com"),
                CUSTOMER_A
        ));

        // Checking out an unknown booking throws BookingNotFoundException
        assertThrows(BookingNotFoundException.class, () -> bookingService.checkoutForCustomer(
                new CheckoutRequest(List.of("does-not-exist"), "alice@example.com"),
                CUSTOMER_A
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
