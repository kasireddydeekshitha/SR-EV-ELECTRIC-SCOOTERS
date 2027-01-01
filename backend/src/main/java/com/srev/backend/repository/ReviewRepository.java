
package com.srev.backend.repository;

import com.srev.backend.entity.Review;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ReviewRepository
        extends MongoRepository<Review, Long> {

    List<Review> findByStatusOrderByCreatedAtDesc(String status);

    List<Review> findAllByOrderByCreatedAtDesc();
}
