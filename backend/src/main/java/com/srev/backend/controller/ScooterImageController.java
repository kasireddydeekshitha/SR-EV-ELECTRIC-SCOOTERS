
package com.srev.backend.controller;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.srev.backend.entity.Scooter;
import com.srev.backend.repository.ScooterRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/scooters")
@CrossOrigin(origins = "http://localhost:5173")
public class ScooterImageController {

    private final Cloudinary cloudinary;
    private final ScooterRepository scooterRepository;

    public ScooterImageController(
            Cloudinary cloudinary,
            ScooterRepository scooterRepository) {

        this.cloudinary = cloudinary;
        this.scooterRepository = scooterRepository;
    }

    // Upload scooter images to Cloudinary
    @PutMapping(
            value = "/{id}/images",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public Scooter uploadImages(
            @PathVariable Long id,
            @RequestParam("images") List<MultipartFile> images) {

        Scooter scooter = scooterRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Scooter not found"
                ));

        // Validate image count
        if (images == null || images.isEmpty() || images.size() > 6) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please upload between 1 and 6 images"
            );
        }

        List<String> uploadedUrls = new ArrayList<>();

        try {
            for (MultipartFile image : images) {

                // Validate empty files
                if (image == null || image.isEmpty()) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Empty image files are not allowed"
                    );
                }

                // Validate file size (10 MB)
                if (image.getSize() > 10 * 1024 * 1024) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Each image must be 10 MB or smaller"
                    );
                }

                // Validate image type
                String contentType = image.getContentType();

                if (contentType == null ||
                        !(contentType.equals("image/jpeg") ||
                          contentType.equals("image/png") ||
                          contentType.equals("image/webp"))) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Only JPG, PNG and WebP images are allowed"
                    );
                }

                // Upload image to Cloudinary
                Map<?, ?> result = cloudinary.uploader().upload(
                        image.getBytes(),
                        ObjectUtils.asMap(
                                "folder", "sr-ev/scooters",
                                "resource_type", "image"
                        )
                );

                Object secureUrl = result.get("secure_url");

                if (secureUrl == null) {
                    throw new IllegalStateException(
                            "Cloudinary did not return an image URL"
                    );
                }

                uploadedUrls.add(secureUrl.toString());
            }

            // Replace the previous gallery
            scooter.setImageUrls(uploadedUrls);

            // Keep first image as fallback
            scooter.setImageUrl(uploadedUrls.get(0));

            // Save image URLs in MongoDB
            return scooterRepository.save(scooter);

        } catch (ResponseStatusException e) {
            throw e;

        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Image upload failed: " + e.getMessage()
            );
        }
    }
}
