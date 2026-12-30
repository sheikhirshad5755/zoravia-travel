package com.wanderly.backend.model;

import java.math.BigDecimal;
import java.util.List;

public class Destination {

    private String id;
    private String name;
    private String location;
    private BigDecimal price;
    private String tag;
    private String imageUrl;
    private String description;
    private String duration;
    private double rating;
    private int reviews;
    private List<String> highlights;
    private boolean active;
    private String createdAt;
    private String updatedAt;

    public Destination() {
    }

    public Destination(
            String id,
            String name,
            String location,
            BigDecimal price,
            String tag,
            String imageUrl,
            String description,
            String duration,
            double rating,
            int reviews,
            List<String> highlights,
            boolean active,
            String createdAt,
            String updatedAt
    ) {
        this.id = id;
        this.name = name;
        this.location = location;
        this.price = price;
        this.tag = tag;
        this.imageUrl = imageUrl;
        this.description = description;
        this.duration = duration;
        this.rating = rating;
        this.reviews = reviews;
        this.highlights = highlights == null ? List.of() : List.copyOf(highlights);
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Destination copy() {
        return new Destination(
                id, name, location, price, tag, imageUrl, description, duration,
                rating, reviews, highlights, active, createdAt, updatedAt
        );
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getTag() { return tag; }
    public void setTag(String tag) { this.tag = tag; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }
    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }
    public int getReviews() { return reviews; }
    public void setReviews(int reviews) { this.reviews = reviews; }
    public List<String> getHighlights() { return highlights; }
    public void setHighlights(List<String> highlights) { this.highlights = highlights == null ? List.of() : List.copyOf(highlights); }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
