package com.wanderly.backend.repository;

import com.wanderly.backend.model.Destination;

import java.util.List;
import java.util.Optional;

public interface DestinationRepository {

    List<Destination> findAll();

    List<Destination> findActive();

    Optional<Destination> findById(String id);

    Destination save(Destination destination);

    boolean deleteById(String id);
}
