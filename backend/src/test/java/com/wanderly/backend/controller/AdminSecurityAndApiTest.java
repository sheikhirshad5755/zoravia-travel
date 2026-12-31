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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class AdminSecurityAndApiTest {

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
    void adminEndpointsRejectMissingInvalidAndNonAdminTokens() throws Exception {
        // Missing token -> 401
        mockMvc.perform(get("/api/admin/dashboard/overview"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        // Invalid token -> 401
        when(firebaseAuth.verifyIdToken("bad-token", true))
                .thenThrow(mock(FirebaseAuthException.class));
        mockMvc.perform(get("/api/admin/dashboard/overview")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer bad-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        // Valid customer token (no admin claim) -> 403
        FirebaseToken customerToken = mockToken("cust-1", "customer@example.com", Map.of("admin", false));
        when(firebaseAuth.verifyIdToken("customer-token", true)).thenReturn(customerToken);
        mockMvc.perform(get("/api/admin/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer customer-token"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void adminTokenUnlocksDashboardDestinationsCustomersBookingsAndAuditLogs() throws Exception {
        FirebaseToken adminToken = mockToken("admin-uid", "admin@zoravia.dev", Map.of("admin", true));
        when(firebaseAuth.verifyIdToken("admin-token", true)).thenReturn(adminToken);

        // /api/admin/me
        mockMvc.perform(get("/api/admin/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.admin").value(true))
                .andExpect(jsonPath("$.email").value("admin@zoravia.dev"));

        // Dashboard overview excludes pending from confirmed revenue
        mockMvc.perform(get("/api/admin/dashboard/overview")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalBookings").value(2))
                .andExpect(jsonPath("$.confirmedBookings").value(1))
                .andExpect(jsonPath("$.pendingBookings").value(1))
                .andExpect(jsonPath("$.netConfirmedRevenue").value(1598.00));

        // Revenue time-series returns only confirmed entries
        mockMvc.perform(get("/api/admin/dashboard/revenue?range=365d")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].bookingCount").value(1));

        // Public catalog works without token
        mockMvc.perform(get("/api/destinations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));

        // Admin Destination CRUD + validation
        String badDest = """
                {
                  "name": "",
                  "location": "Rome",
                  "price": -10,
                  "tag": "Invalid",
                  "imageUrl": "javascript:alert(1)",
                  "description": "Test",
                  "duration": "3 Days"
                }
                """;
        mockMvc.perform(post("/api/admin/destinations")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badDest))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.imageUrl").exists());

        String validDest = """
                {
                  "name": "Italy",
                  "location": "Amalfi Coast",
                  "price": 999.00,
                  "tag": "Trending",
                  "imageUrl": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800",
                  "description": "Scenic coastal cliffs and Mediterranean cuisine.",
                  "duration": "6 Days / 5 Nights",
                  "rating": 4.9,
                  "reviews": 420,
                  "highlights": ["Cliffside Hotel", "Boat Tour"],
                  "active": true
                }
                """;
        MvcResult createDestRes = mockMvc.perform(post("/api/admin/destinations")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validDest))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.price").value(999.00))
                .andReturn();
        String destId = objectMapper.readTree(createDestRes.getResponse().getContentAsString()).get("id").asText();

        // Valid customer token creates booking; spoofed customerEmail is ignored in favor of token email
        FirebaseToken buyerToken = mockToken("buyer-uid", "buyer@example.com", Map.of());
        when(firebaseAuth.verifyIdToken("buyer-token", true)).thenReturn(buyerToken);

        String tamperedBooking = """
                {
                  "destinationId": "%s",
                  "destinationName": "Italy Holiday",
                  "location": "Amalfi Coast",
                  "type": "packages",
                  "date": "2026-11-15",
                  "quantity": 2,
                  "travelers": "2 Adults",
                  "price": 1.00,
                  "customerEmail": "spoofed@example.com"
                }
                """.formatted(destId);
        MvcResult createdBookingRes = mockMvc.perform(post("/api/bookings")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer buyer-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(tamperedBooking))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.price").value(1998.00))
                .andExpect(jsonPath("$.pricingSource").value("server-catalog"))
                .andExpect(jsonPath("$.customerEmail").value("buyer@example.com"))
                .andReturn();
        String bookingId = objectMapper.readTree(createdBookingRes.getResponse().getContentAsString()).get("id").asText();

        // Admin updates booking status to Cancelled and logs audit entry
        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"Cancelled\",\"reason\":\"Customer requested\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Cancelled"));

        // Customers endpoint lists aggregated customers and supports detail lookup
        MvcResult custListRes = mockMvc.perform(get("/api/admin/customers?search=buyer@example.com")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andReturn();
        JsonNode custList = objectMapper.readTree(custListRes.getResponse().getContentAsString());
        String customerId = custList.get(0).get("id").asText();

        mockMvc.perform(get("/api/admin/customers/" + customerId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookings.length()").value(1));

        // Update destination
        mockMvc.perform(put("/api/admin/destinations/" + destId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validDest.replace("999.00", "1050.00")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(1050.00));

        // Cleanup created booking & destination via admin endpoints
        mockMvc.perform(delete("/api/admin/bookings/" + bookingId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/admin/destinations/" + destId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isNoContent());

        // Audit logs captured all admin mutations
        mockMvc.perform(get("/api/admin/audit-logs?limit=20")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer admin-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(5));
    }
}
