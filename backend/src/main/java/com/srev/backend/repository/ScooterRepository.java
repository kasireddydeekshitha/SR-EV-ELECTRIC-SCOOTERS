
package com.srev.backend.repository;

import com.srev.backend.entity.Scooter;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ScooterRepository
        extends MongoRepository<Scooter, Long> {

    List<Scooter> findByActiveTrue();
}
