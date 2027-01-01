
package com.srev.backend.controller;

import com.srev.backend.entity.Review;
import com.srev.backend.repository.ReviewRepository;
import com.srev.backend.service.MongoSequenceService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final MongoSequenceService sequenceService;

    public ReviewController(
            ReviewRepository reviewRepository,
            MongoSequenceService sequenceService) {

        this.reviewRepository = reviewRepository;
        this.sequenceService = sequenceService;
    }

    // Customer submits a review
    public record ReviewRequest(
            @NotBlank
            @Size(max = 80)
            String customerName,

            @Min(1)
            @Max(5)
            Integer rating,

            @NotBlank
            @Size(max = 1000)
            String comment
    ) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Review submitReview(
            @Valid @RequestBody ReviewRequest request) {

        Review review = new Review();

        review.setId(
                sequenceService.generateSequence("reviews")
        );

        review.setCustomerName(request.customerName().trim());
        review.setRating(request.rating());
        review.setComment(request.comment().trim());
        review.setStatus("PENDING");

        review.onCreate();

        return reviewRepository.save(review);
    }

    // Public customers can see approved reviews only
    @GetMapping
    public List<Review> getApprovedReviews() {
        return reviewRepository
                .findByStatusOrderByCreatedAtDesc("APPROVED");
    }

    // Admin can see all submitted reviews
    @GetMapping("/admin")
    public List<Review> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc();
    }

    // Admin approves a review
    @PatchMapping("/admin/{id}/approve")
    public Review approveReview(@PathVariable Long id) {

        Review review = findReview(id);

        review.setStatus("APPROVED");

        return reviewRepository.save(review);
    }

    // Admin rejects a review
    @PatchMapping("/admin/{id}/reject")
    public Review rejectReview(@PathVariable Long id) {

        Review review = findReview(id);

        review.setStatus("REJECTED");

        return reviewRepository.save(review);
    }

    // Admin deletes a review
    @DeleteMapping("/admin/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReview(@PathVariable Long id) {

        Review review = findReview(id);

        reviewRepository.delete(review);
    }

    private Review findReview(Long id) {
        return reviewRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Review not found"
                ));
    }
}
