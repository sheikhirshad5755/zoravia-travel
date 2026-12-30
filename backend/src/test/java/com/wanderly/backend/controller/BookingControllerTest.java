package com.wanderly.backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class BookingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void healthEndpointReportsInMemoryLocalMode() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.storageMode").value("in-memory"))
                .andExpect(jsonPath("$.firebaseInitialized").value(false));

        // Admin endpoints fail closed (503) when FirebaseAuth is not initialized in local mode
        mockMvc.perform(get("/api/admin/dashboard/overview"))
                .andExpect(status().isServiceUnavailable());
    }

    @Test
    void fullBookingLifecycleWorksEndToEnd() throws Exception {
        // 1. Seeded bookings are present
        mockMvc.perform(get("/api/bookings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        // 2. Create a new booking
        String payload = """
                {
                  "destinationName": "Air France AF-007",
                  "location": "NYC (JFK) to Paris (CDG)",
                  "type": "flights",
                  "date": "2026-09-15",
                  "quantity": 2,
                  "travelers": "2 Adults",
                  "price": 640.00
                }
                """;

        MvcResult createResult = mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Pending"))
                .andExpect(jsonPath("$.type").value("flights"))
                .andExpect(jsonPath("$.price").value(640.00))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        String createdId = created.get("id").asText();

        // 3. Fetch single booking
        mockMvc.perform(get("/api/bookings/" + createdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(createdId));

        // 4. Confirm booking
        mockMvc.perform(patch("/api/bookings/" + createdId + "/confirm"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Confirmed"));

        // 5. Double confirm returns 409 Conflict
        mockMvc.perform(patch("/api/bookings/" + createdId + "/confirm"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));

        // 6. Summary calculates subtotal, 7% tax, and total
        mockMvc.perform(get("/api/bookings/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookingCount").value(3))
                .andExpect(jsonPath("$.subtotal").value(2973.00));

        // 7. Checkout confirms only selected pending booking ID
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[\"book-initial-2\"],\"email\":\"is7714467@gmail.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.confirmedBookingIds.length()").value(1))
                .andExpect(jsonPath("$.confirmedBookingIds[0]").value("book-initial-2"))
                .andExpect(jsonPath("$.bookings.length()").value(1))
                .andExpect(jsonPath("$.summary.bookingCount").value(1))
                .andExpect(jsonPath("$.summary.pendingCount").value(0))
                .andExpect(jsonPath("$.summary.confirmedCount").value(1))
                .andExpect(jsonPath("$.summary.subtotal").value(735.00));

        // 7b. Checkout with already-confirmed booking returns 409 Conflict
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[\"book-initial-1\"],\"email\":\"is7714467@gmail.com\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));

        // 7c. Checkout with unknown booking ID returns 404 Not Found
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[\"missing-id\"]}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        // 8. Delete created booking
        mockMvc.perform(delete("/api/bookings/" + createdId))
                .andExpect(status().isNoContent());

        // 9. Deleted booking returns 404
        mockMvc.perform(get("/api/bookings/" + createdId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void invalidCreateRequestReturns400WithFieldErrors() throws Exception {
        String invalidPayload = """
                {
                  "destinationName": "",
                  "location": "Paris",
                  "type": "flights",
                  "date": "not-a-date",
                  "quantity": 0,
                  "travelers": "",
                  "price": -50
                }
                """;

        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.destinationName").exists())
                .andExpect(jsonPath("$.fieldErrors.date").exists())
                .andExpect(jsonPath("$.fieldErrors.quantity").exists())
                .andExpect(jsonPath("$.fieldErrors.travelers").exists())
                .andExpect(jsonPath("$.fieldErrors.price").exists());
    }

    @Test
    void invalidCheckoutRequestsReturn400() throws Exception {
        // Missing body
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        // Empty JSON object
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.bookingIds").exists());

        // Empty bookingIds array
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.bookingIds").exists());

        // Blank booking ID inside array
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[\"   \"]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
