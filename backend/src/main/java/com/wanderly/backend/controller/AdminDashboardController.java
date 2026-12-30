package com.wanderly.backend.controller;

import com.wanderly.backend.dto.DashboardOverviewResponse;
import com.wanderly.backend.dto.RevenuePointResponse;
import com.wanderly.backend.security.FirebasePrincipal;
import com.wanderly.backend.service.AdminDashboardService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

    private final AdminDashboardService dashboardService;

    public AdminDashboardController(AdminDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal FirebasePrincipal principal) {
        return Map.of(
                "uid", principal.uid(),
                "email", principal.email(),
                "admin", true
        );
    }

    @GetMapping("/dashboard/overview")
    public DashboardOverviewResponse getOverview() {
        return dashboardService.getOverview();
    }

    @GetMapping("/dashboard/revenue")
    public List<RevenuePointResponse> getRevenueSeries(@RequestParam(defaultValue = "30d") String range) {
        return dashboardService.getRevenueSeries(range);
    }
}
