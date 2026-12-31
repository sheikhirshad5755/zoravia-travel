package com.wanderly.backend.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.wanderly.backend.dto.ApiErrorResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class FirebaseAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(FirebaseAuthenticationFilter.class);
    private static final String BEARER_PREFIX = "Bearer ";

    private final Optional<FirebaseAuth> firebaseAuth;
    private final boolean checkRevoked;
    private final ObjectMapper objectMapper;

    public FirebaseAuthenticationFilter(
            Optional<FirebaseAuth> firebaseAuth,
            boolean checkRevoked,
            ObjectMapper objectMapper
    ) {
        this.firebaseAuth = firebaseAuth;
        this.checkRevoked = checkRevoked;
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        return !path.startsWith("/api/admin/") && !path.startsWith("/api/bookings");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        boolean isAdminRoute = request.getRequestURI().startsWith("/api/admin/");

        if (firebaseAuth.isEmpty()) {
            writeError(
                    response,
                    request.getRequestURI(),
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Authentication is unavailable because Firebase Auth is not initialized. Run with SPRING_PROFILES_ACTIVE=firestore."
            );
            return;
        }

        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            writeError(
                    response,
                    request.getRequestURI(),
                    HttpStatus.UNAUTHORIZED,
                    "Missing or invalid Authorization Bearer token."
            );
            return;
        }

        String idToken = header.substring(BEARER_PREFIX.length()).trim();
        if (idToken.isEmpty()) {
            writeError(
                    response,
                    request.getRequestURI(),
                    HttpStatus.UNAUTHORIZED,
                    "Empty Firebase ID token."
            );
            return;
        }

        try {
            FirebaseToken decoded = firebaseAuth.get().verifyIdToken(idToken, checkRevoked);
            Map<String, Object> claims = decoded.getClaims();
            boolean isAdmin = Boolean.TRUE.equals(claims.get("admin"));

            if (isAdminRoute && !isAdmin) {
                log.warn("Non-admin user '{}' attempted to access {}", decoded.getUid(), request.getRequestURI());
                writeError(
                        response,
                        request.getRequestURI(),
                        HttpStatus.FORBIDDEN,
                        "Admin privileges are required to access this resource."
                );
                return;
            }

            FirebasePrincipal principal = new FirebasePrincipal(
                    decoded.getUid(),
                    decoded.getEmail() != null ? decoded.getEmail() : "",
                    claims
            );
            List<SimpleGrantedAuthority> authorities = isAdmin
                    ? List.of(new SimpleGrantedAuthority("ROLE_USER"), new SimpleGrantedAuthority("ROLE_ADMIN"))
                    : List.of(new SimpleGrantedAuthority("ROLE_USER"));
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    principal,
                    null,
                    authorities
            );
            SecurityContextHolder.getContext().setAuthentication(auth);
            filterChain.doFilter(request, response);
        } catch (FirebaseAuthException ex) {
            log.warn("Firebase token verification failed on {}: {}", request.getRequestURI(), ex.getErrorCode());
            writeError(
                    response,
                    request.getRequestURI(),
                    HttpStatus.UNAUTHORIZED,
                    "Invalid, expired, or revoked Firebase ID token."
            );
        }
    }

    private void writeError(
            HttpServletResponse response,
            String path,
            HttpStatus status,
            String message
    ) throws IOException {
        ApiErrorResponse error = new ApiErrorResponse(
                Instant.now().toString(),
                status.value(),
                status.getReasonPhrase(),
                message,
                path,
                Map.of()
        );
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), error);
    }
}
