package com.wanderly.backend.repository;

import com.wanderly.backend.model.Booking;

import java.util.List;
import java.util.Optional;

public interface BookingRepository {

    List<Booking> findAll();

    Optional<Booking> findById(String id);

    Booking save(Booking booking);

    boolean deleteById(String id);

    List<Booking> confirmByIds(List<String> ids);

    String getStorageMode();
}
