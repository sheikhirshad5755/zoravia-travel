package com.wanderly.backend.service;

import com.wanderly.backend.dto.BookingResponse;
import com.wanderly.backend.dto.DashboardOverviewResponse;
import com.wanderly.backend.dto.RevenuePointResponse;
import com.wanderly.backend.model.Booking;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.repository.BookingRepository;
import com.wanderly.backend.repository.DestinationRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class AdminDashboardService {

    private final BookingRepository bookingRepository;
    private final DestinationRepository destinationRepository;
    private final CustomerService customerService;
    private final BigDecimal taxRate;

    public AdminDashboardService(
            BookingRepository bookingRepository,
            DestinationRepository destinationRepository,
            CustomerService customerService,
            @Value("${wanderly.pricing.tax-rate:0.07}") BigDecimal taxRate
    ) {
        this.bookingRepository = bookingRepository;
        this.destinationRepository = destinationRepository;
        this.customerService = customerService;
        this.taxRate = taxRate;
    }

    public DashboardOverviewResponse getOverview() {
        List<Booking> bookings = bookingRepository.findAll();

        int pendingCount = 0;
        int confirmedCount = 0;
        int cancelledCount = 0;

        BigDecimal netConfirmedRevenue = BigDecimal.ZERO;
        BigDecimal taxCollected = BigDecimal.ZERO;
        BigDecimal grossConfirmedRevenue = BigDecimal.ZERO;
        BigDecimal pendingValue = BigDecimal.ZERO;

        for (Booking booking : bookings) {
            BigDecimal subtotal = safeAmount(booking.getPrice());
            BigDecimal tax = booking.getTaxAmount() != null
                    ? safeAmount(booking.getTaxAmount())
                    : subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal total = booking.getTotalAmount() != null
                    ? safeAmount(booking.getTotalAmount())
                    : subtotal.add(tax).setScale(2, RoundingMode.HALF_UP);

            if (booking.getStatus() == BookingStatus.CONFIRMED) {
                confirmedCount++;
                netConfirmedRevenue = netConfirmedRevenue.add(subtotal);
                taxCollected = taxCollected.add(tax);
                grossConfirmedRevenue = grossConfirmedRevenue.add(total);
            } else if (booking.getStatus() == BookingStatus.PENDING) {
                pendingCount++;
                pendingValue = pendingValue.add(subtotal);
            } else {
                cancelledCount++;
            }
        }

        List<BookingResponse> recent = bookings.stream()
                .limit(6)
                .map(BookingResponse::from)
                .toList();

        return new DashboardOverviewResponse(
                bookings.size(),
                pendingCount,
                confirmedCount,
                cancelledCount,
                netConfirmedRevenue.setScale(2, RoundingMode.HALF_UP),
                taxCollected.setScale(2, RoundingMode.HALF_UP),
                grossConfirmedRevenue.setScale(2, RoundingMode.HALF_UP),
                pendingValue.setScale(2, RoundingMode.HALF_UP),
                destinationRepository.findAll().size(),
                customerService.listCustomers(null).size(),
                recent
        );
    }

    public List<RevenuePointResponse> getRevenueSeries(String range) {
        int days = switch (range == null ? "30d" : range.trim().toLowerCase()) {
            case "90d" -> 90;
            case "12m", "365d" -> 365;
            default -> 30;
        };

        boolean groupByMonth = days >= 365;
        LocalDate cutoff = LocalDate.now(ZoneOffset.UTC).minusDays(days);

        Map<String, Bucket> buckets = new TreeMap<>();
        for (Booking booking : bookingRepository.findAll()) {
            if (booking.getStatus() != BookingStatus.CONFIRMED) {
                continue;
            }
            LocalDate date = parseRevenueDate(booking);
            if (date.isBefore(cutoff)) {
                continue;
            }
            String key = groupByMonth ? date.toString().substring(0, 7) : date.toString();
            BigDecimal subtotal = safeAmount(booking.getPrice());
            BigDecimal tax = booking.getTaxAmount() != null
                    ? safeAmount(booking.getTaxAmount())
                    : subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal gross = booking.getTotalAmount() != null
                    ? safeAmount(booking.getTotalAmount())
                    : subtotal.add(tax).setScale(2, RoundingMode.HALF_UP);

            Bucket bucket = buckets.computeIfAbsent(key, k -> new Bucket());
            bucket.count++;
            bucket.subtotal = bucket.subtotal.add(subtotal);
            bucket.tax = bucket.tax.add(tax);
            bucket.gross = bucket.gross.add(gross);
        }

        return buckets.entrySet().stream()
                .map(entry -> new RevenuePointResponse(
                        entry.getKey(),
                        entry.getValue().count,
                        entry.getValue().subtotal.setScale(2, RoundingMode.HALF_UP),
                        entry.getValue().tax.setScale(2, RoundingMode.HALF_UP),
                        entry.getValue().gross.setScale(2, RoundingMode.HALF_UP)
                ))
                .sorted(Comparator.comparing(RevenuePointResponse::period))
                .toList();
    }

    private LocalDate parseRevenueDate(Booking booking) {
        String raw = booking.getPaidAt() != null && !booking.getPaidAt().isBlank()
                ? booking.getPaidAt()
                : booking.getCreatedAt();
        if (raw != null && raw.length() >= 10) {
            try {
                return Instant.parse(raw).atZone(ZoneOffset.UTC).toLocalDate();
            } catch (Exception ignored) {
                try {
                    return LocalDate.parse(raw.substring(0, 10));
                } catch (Exception ignoredAgain) {
                    // Fallback below
                }
            }
        }
        return LocalDate.now(ZoneOffset.UTC);
    }

    private BigDecimal safeAmount(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private static final class Bucket {
        int count;
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal tax = BigDecimal.ZERO;
        BigDecimal gross = BigDecimal.ZERO;
    }
}
