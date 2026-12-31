package com.wanderly.backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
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

    @MockitoBean
    private FirebaseAuth firebaseAuth;

    private FirebaseToken mockToken(String uid, String email, Map<String, Object> claims) {
        FirebaseToken token = mock(FirebaseToken.class);
        when(token.getUid()).thenReturn(uid);
        when(token.getEmail()).thenReturn(email);
        when(token.getClaims()).thenReturn(claims);
        return token;
    }

    @Test
    void healthAndDestinationsRemainPublicWhileBookingsRequireAuth() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/destinations"))
                .andExpect(status().isOk());

        // Unauthenticated requests to /api/bookings/** -> 401 Unauthorized
        mockMvc.perform(get("/api/bookings"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
        mockMvc.perform(get("/api/bookings/summary"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(patch("/api/bookings/any-id/confirm"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/bookings/any-id"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/bookings/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[\"any-id\"]}"))
                .andExpect(status().isUnauthorized());

        // Invalid token -> 401
        when(firebaseAuth.verifyIdToken("invalid-token", true))
                .thenThrow(mock(FirebaseAuthException.class));
        mockMvc.perform(get("/api/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer invalid-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void customerBookingLifecycleAndOwnershipIsolationWorkEndToEnd() throws Exception {
        FirebaseToken alice = mockToken("uid-alice", "alice@example.com", Map.of());
        FirebaseToken bob = mockToken("uid-bob", "bob@example.com", Map.of());
        when(firebaseAuth.verifyIdToken("alice-token", true)).thenReturn(alice);
        when(firebaseAuth.verifyIdToken("bob-token", true)).thenReturn(bob);

        // 1. Alice creates a booking (spoofed email is ignored in favor of token email)
        String payload = """
                {
                  "destinationName": "Air France AF-007",
                  "location": "NYC (JFK) to Paris (CDG)",
                  "type": "flights",
                  "date": "2026-09-15",
                  "quantity": 2,
                  "travelers": "2 Adults",
                  "price": 640.00,
                  "customerEmail": "spoofed@evil.com"
                }
                """;

        MvcResult createResult = mockMvc.perform(post("/api/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Pending"))
                .andExpect(jsonPath("$.type").value("flights"))
                .andExpect(jsonPath("$.price").value(640.00))
                .andExpect(jsonPath("$.customerEmail").value("alice@example.com"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        String createdId = created.get("id").asText();

        // 2. Alice sees her booking; Bob sees none
        mockMvc.perform(get("/api/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(createdId));

        mockMvc.perform(get("/api/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer bob-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // 3. Bob is forbidden from viewing, confirming, checking out, or deleting Alice's booking
        mockMvc.perform(get("/api/bookings/" + createdId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer bob-token"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(patch("/api/bookings/" + createdId + "/confirm")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer bob-token"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(post("/api/bookings/checkout")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer bob-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[\"" + createdId + "\"]}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(delete("/api/bookings/" + createdId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer bob-token"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        // 4. Alice creates a second booking for checkout
        MvcResult secondResult = mockMvc.perform(post("/api/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload.replace("640.00", "500.00")))
                .andExpect(status().isCreated())
                .andReturn();
        String secondId = objectMapper.readTree(secondResult.getResponse().getContentAsString()).get("id").asText();

        // 5. Alice confirms her first booking
        mockMvc.perform(patch("/api/bookings/" + createdId + "/confirm")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Confirmed"));

        // 6. Double confirm returns 409 Conflict
        mockMvc.perform(patch("/api/bookings/" + createdId + "/confirm")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));

        // 7. Summary calculates Alice's bookings only
        mockMvc.perform(get("/api/bookings/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookingCount").value(2))
                .andExpect(jsonPath("$.subtotal").value(1140.00));

        // 8. Checkout confirms only Alice's selected pending booking ID using token email
        mockMvc.perform(post("/api/bookings/checkout")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[\"" + secondId + "\"],\"email\":\"spoofed@evil.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recipientEmail").value("alice@example.com"))
                .andExpect(jsonPath("$.confirmedBookingIds[0]").value(secondId));

        // 9. Alice deletes her bookings
        mockMvc.perform(delete("/api/bookings/" + createdId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token"))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/bookings/" + secondId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token"))
                .andExpect(status().isNoContent());

        // 10. Deleted booking returns 404
        mockMvc.perform(get("/api/bookings/" + createdId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void invalidCreateAndCheckoutRequestsReturn400ForAuthenticatedUser() throws Exception {
        FirebaseToken alice = mockToken("uid-alice", "alice@example.com", Map.of());
        when(firebaseAuth.verifyIdToken("alice-token", true)).thenReturn(alice);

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
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.destinationName").exists())
                .andExpect(jsonPath("$.fieldErrors.date").exists())
                .andExpect(jsonPath("$.fieldErrors.quantity").exists())
                .andExpect(jsonPath("$.fieldErrors.travelers").exists())
                .andExpect(jsonPath("$.fieldErrors.price").exists());

        mockMvc.perform(post("/api/bookings/checkout")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer alice-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bookingIds\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.bookingIds").exists());
    }
}
