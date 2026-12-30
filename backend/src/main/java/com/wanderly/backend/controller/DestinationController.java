package com.wanderly.backend.controller;

import com.wanderly.backend.dto.DestinationResponse;
import com.wanderly.backend.service.DestinationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/destinations")
public class DestinationController {

    private final DestinationService destinationService;

    public DestinationController(DestinationService destinationService) {
        this.destinationService = destinationService;
    }

    @GetMapping
    public List<DestinationResponse> getActiveDestinations() {
        return destinationService.getActiveDestinations();
    }

    @GetMapping("/{id}")
    public DestinationResponse getActiveDestinationById(@PathVariable String id) {
        return destinationService.getActiveDestinationById(id);
    }
}
