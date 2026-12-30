package com.wanderly.backend.service;

import com.wanderly.backend.dto.BookingResponse;
import com.wanderly.backend.dto.CustomerDetailResponse;
import com.wanderly.backend.dto.CustomerSummaryResponse;
import com.wanderly.backend.exception.ResourceNotFoundException;
import com.wanderly.backend.model.Booking;
import com.wanderly.backend.model.BookingStatus;
import com.wanderly.backend.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class CustomerService {

    private static final String DEFAULT_CUSTOMER_EMAIL = "is7714467@gmail.com";

    private final BookingRepository bookingRepository;
    private final BigDecimal taxRate;

    public CustomerService(
            BookingRepository bookingRepository,
            @Value("${wanderly.pricing.tax-rate:0.07}") BigDecimal taxRate
    ) {
        this.bookingRepository = bookingRepository;
        this.taxRate = taxRate;
    }

    public List<CustomerSummaryResponse> listCustomers(String search) {
        Map<String, List<Booking>> grouped = groupByCustomer(bookingRepository.findAll());
        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);

        return grouped.entrySet().stream()
                .map(entry -> toSummary(entry.getKey(), entry.getValue()))
                .filter(c -> query.isEmpty() || c.email().toLowerCase(Locale.ROOT).contains(query))
                .sorted(Comparator.comparing(CustomerSummaryResponse::lastBookingAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public CustomerDetailResponse getCustomerDetail(String customerId) {
        Map<String, List<Booking>> grouped = groupByCustomer(bookingRepository.findAll());
        for (Map.Entry<String, List<Booking>> entry : grouped.entrySet()) {
            String encodedId = encodeId(entry.getKey());
            if (encodedId.equals(customerId) || entry.getKey().equalsIgnoreCase(customerId)) {
                List<Booking> bookings = entry.getValue().stream()
                        .sorted(Comparator.comparing(Booking::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                        .toList();
                return new CustomerDetailResponse(
                        toSummary(entry.getKey(), bookings),
                        bookings.stream().map(BookingResponse::from).toList()
                );
            }
        }
        throw new ResourceNotFoundException("Customer not found with id: " + customerId);
    }

    private Map<String, List<Booking>> groupByCustomer(List<Booking> bookings) {
        Map<String, List<Booking>> grouped = new LinkedHashMap<>();
        for (Booking booking : bookings) {
            String email = (booking.getCustomerEmail() != null && !booking.getCustomerEmail().isBlank())
                    ? booking.getCustomerEmail().trim().toLowerCase(Locale.ROOT)
                    : DEFAULT_CUSTOMER_EMAIL;
            grouped.computeIfAbsent(email, k -> new ArrayList<>()).add(booking);
        }
        return grouped;
    }

    private CustomerSummaryResponse toSummary(String email, List<Booking> bookings) {
        int confirmed = 0;
        int pending = 0;
        int cancelled = 0;
        BigDecimal lifetimeSpend = BigDecimal.ZERO;
        String firstBookingAt = null;
        String lastBookingAt = null;

        for (Booking b : bookings) {
            if (b.getStatus() == BookingStatus.CONFIRMED) {
                confirmed++;
                BigDecimal subtotal = b.getPrice() != null ? b.getPrice() : BigDecimal.ZERO;
                BigDecimal total = b.getTotalAmount() != null
                        ? b.getTotalAmount()
                        : subtotal.add(subtotal.multiply(taxRate)).setScale(2, RoundingMode.HALF_UP);
                lifetimeSpend = lifetimeSpend.add(total);
            } else if (b.getStatus() == BookingStatus.PENDING) {
                pending++;
            } else {
                cancelled++;
            }

            String created = b.getCreatedAt();
            if (created != null) {
                if (firstBookingAt == null || created.compareTo(firstBookingAt) < 0) {
                    firstBookingAt = created;
                }
                if (lastBookingAt == null || created.compareTo(lastBookingAt) > 0) {
                    lastBookingAt = created;
                }
            }
        }

        return new CustomerSummaryResponse(
                encodeId(email),
                email,
                bookings.size(),
                confirmed,
                pending,
                cancelled,
                lifetimeSpend.setScale(2, RoundingMode.HALF_UP),
                firstBookingAt,
                lastBookingAt
        );
    }

    private String encodeId(String email) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(email.getBytes(StandardCharsets.UTF_8));
    }
}
