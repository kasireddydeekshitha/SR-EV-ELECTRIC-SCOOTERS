
package com.srev.backend.controller;

import com.srev.backend.entity.Scooter;
import com.srev.backend.repository.ScooterRepository;
import com.srev.backend.service.MongoSequenceService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/scooters")
@CrossOrigin(origins = "http://localhost:5173")
public class ScooterController {

    private final ScooterRepository scooterRepository;
    private final MongoSequenceService sequenceService;

    public ScooterController(
            ScooterRepository scooterRepository,
            MongoSequenceService sequenceService) {
        this.scooterRepository = scooterRepository;
        this.sequenceService = sequenceService;
    }

    // Get all active scooters
    @GetMapping
    public List<Scooter> getAllScooters() {
        return scooterRepository.findByActiveTrue();
    }

    // Get scooter by ID
    @GetMapping("/{id}")
    public Scooter getScooterById(@PathVariable Long id) {
        return scooterRepository.findById(id)
                .filter(s -> Boolean.TRUE.equals(s.getActive()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Scooter not found"
                ));
    }

    // Add new scooter
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Scooter addScooter(@RequestBody Scooter scooter) {

        scooter.setId(
                sequenceService.generateSequence("scooters")
        );

        scooter.onCreate();

        if (scooter.getActive() == null) {
            scooter.setActive(true);
        }

        return scooterRepository.save(scooter);
    }

    // Update scooter details
    @PutMapping("/{id}")
    public Scooter updateScooter(
            @PathVariable Long id,
            @RequestBody Scooter updatedScooter) {

        Scooter scooter = scooterRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Scooter not found"
                ));

        scooter.setName(updatedScooter.getName());
        scooter.setModel(updatedScooter.getModel());
        scooter.setCategory(updatedScooter.getCategory());
        scooter.setDescription(updatedScooter.getDescription());
        scooter.setPrice(updatedScooter.getPrice());
        scooter.setRangeKm(updatedScooter.getRangeKm());
        scooter.setTopSpeedKmph(updatedScooter.getTopSpeedKmph());

        scooter.setBatteryCapacityKwh(
                updatedScooter.getBatteryCapacityKwh()
        );

        scooter.setChargingTime(updatedScooter.getChargingTime());
        scooter.setImageUrl(updatedScooter.getImageUrl());
        scooter.setActive(updatedScooter.getActive());

        // Preserve existing imageUrls.
        // Gallery uploads are handled by ScooterImageController.

        return scooterRepository.save(scooter);
    }

    // Soft delete scooter
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteScooter(@PathVariable Long id) {

        Scooter scooter = scooterRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Scooter not found"
                ));

        scooter.setActive(false);
        scooterRepository.save(scooter);
    }
}
