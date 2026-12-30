package com.wanderly.backend.model;

import java.math.BigDecimal;

public class Booking {

    private String id;
    private String destinationName;
    private String location;
    private SearchTab type;
    private String date;
    private int quantity;
    private String travelers;
    private BigDecimal price;
    private BookingStatus status;
    private String createdAt;

    // Extended fields (nullable for backward compatibility with existing Firestore docs)
    private String destinationId;
    private String customerId;
    private String customerEmail;
    private BigDecimal taxAmount;
    private BigDecimal totalAmount;
    private String paidAt;
    private String updatedAt;
    private String pricingSource;

    public Booking() {
    }

    public Booking(
            String id,
            String destinationName,
            String location,
            SearchTab type,
            String date,
            int quantity,
            String travelers,
            BigDecimal price,
            BookingStatus status,
            String createdAt
    ) {
        this.id = id;
        this.destinationName = destinationName;
        this.location = location;
        this.type = type;
        this.date = date;
        this.quantity = quantity;
        this.travelers = travelers;
        this.price = price;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Booking copy() {
        Booking clone = new Booking(
                id,
                destinationName,
                location,
                type,
                date,
                quantity,
                travelers,
                price,
                status,
                createdAt
        );
        clone.setDestinationId(destinationId);
        clone.setCustomerId(customerId);
        clone.setCustomerEmail(customerEmail);
        clone.setTaxAmount(taxAmount);
        clone.setTotalAmount(totalAmount);
        clone.setPaidAt(paidAt);
        clone.setUpdatedAt(updatedAt);
        clone.setPricingSource(pricingSource);
        return clone;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDestinationName() {
        return destinationName;
    }

    public void setDestinationName(String destinationName) {
        this.destinationName = destinationName;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public SearchTab getType() {
        return type;
    }

    public void setType(SearchTab type) {
        this.type = type;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public String getTravelers() {
        return travelers;
    }

    public void setTravelers(String travelers) {
        this.travelers = travelers;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public String getDestinationId() {
        return destinationId;
    }

    public void setDestinationId(String destinationId) {
        this.destinationId = destinationId;
    }

    public String getCustomerId() {
        return customerId;
    }

    public void setCustomerId(String customerId) {
        this.customerId = customerId;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public BigDecimal getTaxAmount() {
        return taxAmount;
    }

    public void setTaxAmount(BigDecimal taxAmount) {
        this.taxAmount = taxAmount;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getPaidAt() {
        return paidAt;
    }

    public void setPaidAt(String paidAt) {
        this.paidAt = paidAt;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getPricingSource() {
        return pricingSource;
    }

    public void setPricingSource(String pricingSource) {
        this.pricingSource = pricingSource;
    }
}
