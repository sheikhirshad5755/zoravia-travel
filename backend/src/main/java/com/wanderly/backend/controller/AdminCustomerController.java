package com.wanderly.backend.controller;

import com.wanderly.backend.dto.CustomerDetailResponse;
import com.wanderly.backend.dto.CustomerSummaryResponse;
import com.wanderly.backend.service.CustomerService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController {

    private final CustomerService customerService;

    public AdminCustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public List<CustomerSummaryResponse> listCustomers(@RequestParam(required = false) String search) {
        return customerService.listCustomers(search);
    }

    @GetMapping("/{customerId}")
    public CustomerDetailResponse getCustomerDetail(@PathVariable String customerId) {
        return customerService.getCustomerDetail(customerId);
    }
}
