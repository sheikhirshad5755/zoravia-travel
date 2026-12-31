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
import com.wanderly.backend.model.Booking;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.model.Destination;
import com.wanderly.backend.model.SearchTab;
import com.wanderly.backend.repository.BookingRepository;
import com.wanderly.backend.repository.DestinationRepository;
import com.wanderly.backend.security.FirebasePrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final String DEFAULT_RECIPIENT_EMAIL = "is7714467@gmail.com";

    private final BookingRepository bookingRepository;
    private final DestinationRepository destinationRepository;
    private final AuditLogService auditLogService;
    private final BigDecimal taxRate;

    public BookingService(BookingRepository bookingRepository, BigDecimal taxRate) {
        this(bookingRepository, null, null, taxRate);
    }

    @Autowired
    public BookingService(
            BookingRepository bookingRepository,
            @Autowired(required = false) DestinationRepository destinationRepository,
            @Autowired(required = false) AuditLogService auditLogService,
            @Value("${wanderly.pricing.tax-rate:0.07}") BigDecimal taxRate
    ) {
        this.bookingRepository = bookingRepository;
        this.destinationRepository = destinationRepository;
        this.auditLogService = auditLogService;
        this.taxRate = taxRate;
    }

    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(BookingResponse::from)
                .toList();
    }

    public List<BookingResponse> getBookingsForCustomer(FirebasePrincipal principal) {
        String uid = requireUid(principal);
        return bookingRepository.findAll().stream()
                .filter(b -> uid.equals(b.getCustomerId()))
                .map(BookingResponse::from)
                .toList();
    }

    public List<BookingResponse> searchBookings(String search, BookingStatus status, SearchTab type) {
        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return bookingRepository.findAll().stream()
                .filter(b -> status == null || b.getStatus() == status)
                .filter(b -> type == null || b.getType() == type)
                .filter(b -> {
                    if (query.isEmpty()) return true;
                    return containsIgnoreCase(b.getId(), query)
                            || containsIgnoreCase(b.getDestinationName(), query)
                            || containsIgnoreCase(b.getLocation(), query)
                            || containsIgnoreCase(b.getCustomerEmail(), query);
                })
                .map(BookingResponse::from)
                .toList();
    }

    public BookingResponse getBookingById(String id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));
        return BookingResponse.from(booking);
    }

    public BookingResponse getBookingByIdForCustomer(String id, FirebasePrincipal principal) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));
        assertOwnership(booking, principal);
        return BookingResponse.from(booking);
    }

    public BookingResponse createBooking(CreateBookingRequest request, FirebasePrincipal principal) {
        String uid = requireUid(principal);
        String verifiedEmail = (principal.email() != null && !principal.email().isBlank())
                ? principal.email().trim().toLowerCase(Locale.ROOT)
                : "";
        validateIsoDate(request.date());

        String id = "booking-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
        String now = Instant.now().toString();

        // Resolve authoritative price from destinations catalog whenever destinationId is supplied
        BigDecimal subtotal = request.price().setScale(2, RoundingMode.HALF_UP);
        String pricingSource = "client-submitted";
        String resolvedDestinationId = null;

        if (request.destinationId() != null && !request.destinationId().isBlank() && destinationRepository != null) {
            Optional<Destination> catalogMatch = destinationRepository.findById(request.destinationId().trim());
            if (catalogMatch.isPresent() && catalogMatch.get().isActive()) {
                subtotal = catalogMatch.get().getPrice()
                        .multiply(BigDecimal.valueOf(request.quantity()))
                        .setScale(2, RoundingMode.HALF_UP);
                pricingSource = "server-catalog";
                resolvedDestinationId = catalogMatch.get().getId();
            }
        }

        BigDecimal taxAmount = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = subtotal.add(taxAmount).setScale(2, RoundingMode.HALF_UP);

        Booking booking = new Booking(
                id,
                request.destinationName().trim(),
                request.location().trim(),
                request.type(),
                request.date().trim(),
                request.quantity(),
                request.travelers().trim(),
                subtotal,
                BookingStatus.PENDING,
                now
        );
        booking.setDestinationId(resolvedDestinationId);
        // Always associate with verified Firebase token identity; never trust frontend-supplied email/ID
        booking.setCustomerId(uid);
        booking.setCustomerEmail(verifiedEmail.isEmpty() ? null : verifiedEmail);
        booking.setTaxAmount(taxAmount);
        booking.setTotalAmount(totalAmount);
        booking.setUpdatedAt(now);
        booking.setPricingSource(pricingSource);

        Booking saved = bookingRepository.save(booking);
        return BookingResponse.from(saved);
    }

    public BookingResponse confirmBookingForCustomer(String id, FirebasePrincipal principal) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));
        assertOwnership(booking, principal);

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            throw new BookingConflictException("Booking '" + id + "' is already confirmed.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingConflictException("Cancelled booking '" + id + "' cannot be confirmed.");
        }

        String now = Instant.now().toString();
        BigDecimal subtotal = booking.getPrice().setScale(2, RoundingMode.HALF_UP);
        BigDecimal tax = booking.getTaxAmount() != null
                ? booking.getTaxAmount()
                : subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setTaxAmount(tax);
        booking.setTotalAmount(subtotal.add(tax).setScale(2, RoundingMode.HALF_UP));
        booking.setPaidAt(now);
        booking.setUpdatedAt(now);
        Booking updated = bookingRepository.save(booking);
        return BookingResponse.from(updated);
    }

    public BookingResponse updateBookingStatus(
            String id,
            BookingStatus newStatus,
            String reason,
            FirebasePrincipal actor
    ) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));

        BookingStatus previousStatus = booking.getStatus();
        if (previousStatus == newStatus) {
            return BookingResponse.from(booking);
        }

        String now = Instant.now().toString();
        booking.setStatus(newStatus);
        booking.setUpdatedAt(now);
        if (newStatus == BookingStatus.CONFIRMED) {
            BigDecimal subtotal = booking.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal tax = booking.getTaxAmount() != null
                    ? booking.getTaxAmount()
                    : subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
            booking.setTaxAmount(tax);
            booking.setTotalAmount(subtotal.add(tax).setScale(2, RoundingMode.HALF_UP));
            if (booking.getPaidAt() == null) {
                booking.setPaidAt(now);
            }
        }

        Booking saved = bookingRepository.save(booking);
        if (auditLogService != null) {
            auditLogService.record(
                    actor,
                    "BOOKING_STATUS_UPDATED",
                    "booking",
                    id,
                    Map.of("status", previousStatus.getValue()),
                    Map.of("status", newStatus.getValue()),
                    reason != null && !reason.isBlank()
                            ? reason
                            : "Changed status from " + previousStatus.getValue() + " to " + newStatus.getValue()
            );
        }
        return BookingResponse.from(saved);
    }

    public void deleteBookingForCustomer(String id, FirebasePrincipal principal) {
        Booking existing = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));
        assertOwnership(existing, principal);
        bookingRepository.deleteById(id);
    }

    public void deleteBookingAsAdmin(String id, FirebasePrincipal actor) {
        Booking existing = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));
        bookingRepository.deleteById(id);
        if (auditLogService != null) {
            auditLogService.record(
                    actor,
                    "BOOKING_DELETED",
                    "booking",
                    id,
                    Map.of(
                            "destinationName", existing.getDestinationName(),
                            "status", existing.getStatus().getValue(),
                            "price", existing.getPrice().toPlainString()
                    ),
                    Map.of(),
                    "Deleted booking by admin"
            );
        }
    }

    public CheckoutSummaryResponse calculateSummaryForCustomer(FirebasePrincipal principal) {
        String uid = requireUid(principal);
        List<Booking> active = bookingRepository.findAll().stream()
                .filter(b -> uid.equals(b.getCustomerId()))
                .filter(b -> b.getStatus() != BookingStatus.CANCELLED)
                .toList();
        return buildSummary(active);
    }

    public CheckoutResponse checkoutForCustomer(CheckoutRequest request, FirebasePrincipal principal) {
        requireUid(principal);
        if (request == null || request.bookingIds() == null || request.bookingIds().isEmpty()) {
            throw new EmptyCartException("At least one booking ID is required for checkout.");
        }

        List<String> uniqueIds = request.bookingIds().stream()
                .map(id -> id == null ? "" : id.trim())
                .peek(id -> {
                    if (id.isEmpty()) {
                        throw new IllegalArgumentException("Booking ID must not be blank.");
                    }
                })
                .collect(Collectors.collectingAndThen(
                        Collectors.toCollection(LinkedHashSet::new),
                        List::copyOf
                ));

        // Verify every requested booking exists and belongs to the authenticated user
        for (String id : uniqueIds) {
            Booking booking = bookingRepository.findById(id)
                    .orElseThrow(() -> new BookingNotFoundException(id));
            assertOwnership(booking, principal);
        }

        // Always use the verified Firebase token email for checkout confirmation
        String recipientEmail = (principal.email() != null && !principal.email().isBlank())
                ? principal.email().trim().toLowerCase(Locale.ROOT)
                : DEFAULT_RECIPIENT_EMAIL;

        List<Booking> confirmedBookings = bookingRepository.confirmByIds(uniqueIds);
        List<String> confirmedIds = confirmedBookings.stream()
                .map(Booking::getId)
                .toList();

        CheckoutSummaryResponse summary = buildSummary(confirmedBookings);
        String message = "Thank you for booking with Zoravia Travel! Confirmed " + confirmedIds.size()
                + " selected booking(s). An itinerary confirmation has been dispatched to " + recipientEmail + ".";

        return new CheckoutResponse(
                message,
                recipientEmail,
                confirmedIds,
                summary,
                confirmedBookings.stream().map(BookingResponse::from).toList()
        );
    }

    private String requireUid(FirebasePrincipal principal) {
        if (principal == null || principal.uid() == null || principal.uid().isBlank()) {
            throw new BookingAccessDeniedException("Authenticated user is required to access bookings.");
        }
        return principal.uid();
    }

    private void assertOwnership(Booking booking, FirebasePrincipal principal) {
        String uid = requireUid(principal);
        if (booking.getCustomerId() == null || !uid.equals(booking.getCustomerId())) {
            throw new BookingAccessDeniedException("You do not have permission to access this booking.");
        }
    }

    private CheckoutSummaryResponse buildSummary(List<Booking> bookings) {
        int pendingCount = 0;
        int confirmedCount = 0;
        BigDecimal subtotal = BigDecimal.ZERO;

        for (Booking booking : bookings) {
            if (booking.getPrice() != null) {
                subtotal = subtotal.add(booking.getPrice());
            }
            if (booking.getStatus() == BookingStatus.CONFIRMED) {
                confirmedCount++;
            } else {
                pendingCount++;
            }
        }

        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal taxAmount = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = subtotal.add(taxAmount).setScale(2, RoundingMode.HALF_UP);

        return new CheckoutSummaryResponse(
                bookings.size(),
                pendingCount,
                confirmedCount,
                subtotal,
                taxRate,
                taxAmount,
                totalAmount
        );
    }

    private boolean containsIgnoreCase(String value, String queryLower) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(queryLower);
    }

    private void validateIsoDate(String date) {
        try {
            LocalDate.parse(date.trim());
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException("Invalid calendar date '" + date + "'. Expected valid YYYY-MM-DD date.");
        }
    }
}
