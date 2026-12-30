package com.wanderly.backend.controller;

import com.wanderly.backend.dto.DestinationRequest;
import com.wanderly.backend.dto.DestinationResponse;
import com.wanderly.backend.security.FirebasePrincipal;
import com.wanderly.backend.service.DestinationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/destinations")
public class AdminDestinationController {

    private final DestinationService destinationService;

    public AdminDestinationController(DestinationService destinationService) {
        this.destinationService = destinationService;
    }

    @GetMapping
    public List<DestinationResponse> listAll() {
        return destinationService.getAllDestinations();
    }

    @GetMapping("/{id}")
    public DestinationResponse getById(@PathVariable String id) {
        return destinationService.getDestinationById(id);
    }

    @PostMapping
    public ResponseEntity<DestinationResponse> create(
            @Valid @RequestBody DestinationRequest request,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        DestinationResponse created = destinationService.createDestination(request, principal);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public DestinationResponse update(
            @PathVariable String id,
            @Valid @RequestBody DestinationRequest request,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        return destinationService.updateDestination(id, request, principal);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable String id,
            @AuthenticationPrincipal FirebasePrincipal principal
    ) {
        destinationService.deleteDestination(id, principal);
        return ResponseEntity.noContent().build();
    }
}
