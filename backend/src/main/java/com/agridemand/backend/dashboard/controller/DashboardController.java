package com.agridemand.backend.dashboard.controller;

import com.agridemand.backend.dashboard.dto.DashboardDto;
import com.agridemand.backend.dashboard.service.DashboardService;
import com.agridemand.backend.dashboard.service.DashboardService.Period;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final DashboardService dashboards;

    public DashboardController(DashboardService dashboards) {
        this.dashboards = dashboards;
    }

    @GetMapping("/farmer/dashboard")
    public DashboardDto.Farmer farmer(Authentication auth) {
        return dashboards.farmer(auth.getName());
    }

    @GetMapping("/shop/dashboard")
    public DashboardDto.Shop shop(Authentication auth) {
        return dashboards.shop(auth.getName());
    }

    @GetMapping("/shop/analytics")
    public DashboardDto.ShopAnalytics shopAnalytics(Authentication auth, @RequestParam(defaultValue = "MONTHLY") Period period) {
        return dashboards.shopAnalytics(auth.getName(), period);
    }

    @GetMapping({"/admin/dashboard", "/admin/analytics"})
    public DashboardDto.Admin admin() {
        return dashboards.admin();
    }
}
