package com.bizconnect.backend.controller;

import com.bizconnect.backend.entity.Product;
import com.bizconnect.backend.entity.Role;
import com.bizconnect.backend.entity.User;
import com.bizconnect.backend.repository.ProductRepository;
import com.bizconnect.backend.repository.UserRepository;
import com.bizconnect.backend.service.ProductImageStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductImageController {

    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp"
    );

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductImageStorageService imageStorage;

    @PostMapping(
            value = "/{id}/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadProductImage(
            @PathVariable Long id,
            @RequestPart("file") MultipartFile file,
            Authentication authentication
    ) throws IOException {

        User wholesaler = currentWholesaler(authentication);
        Product product = ownedProduct(id, wholesaler);

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please select an image."
            );
        }

        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Image must be 5 MB or smaller."
            );
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Only JPG, PNG and WebP images are allowed."
            );
        }

        ProductImageStorageService.UploadedImage uploaded = imageStorage.upload(file);
        String oldPublicId = product.getImagePublicId();

        product.setImageUrl(uploaded.url());
        product.setImagePublicId(uploaded.publicId());
        Product saved = productRepository.save(product);

        // Remove the previous image only after the new image is safely saved.
        if (oldPublicId != null && !oldPublicId.isBlank()) {
            try {
                imageStorage.delete(oldPublicId);
            } catch (IOException ignored) {
                // A stale image can be cleaned up later; do not fail the saved update.
            }
        }

        return ResponseEntity.ok(Map.of(
                "productId", saved.getId(),
                "imageUrl", saved.getImageUrl()
        ));
    }

    @DeleteMapping("/{id}/image")
    public ResponseEntity<?> deleteProductImage(
            @PathVariable Long id,
            Authentication authentication
    ) throws IOException {

        User wholesaler = currentWholesaler(authentication);
        Product product = ownedProduct(id, wholesaler);

        String publicId = product.getImagePublicId();
        product.setImageUrl(null);
        product.setImagePublicId(null);
        productRepository.save(product);

        if (publicId != null && !publicId.isBlank()) {
            imageStorage.delete(publicId);
        }

        return ResponseEntity.noContent().build();
    }

    private User currentWholesaler(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User account not found."
                ));

        if (user.getRole() != Role.WHOLESALER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only wholesalers can manage product images."
            );
        }

        return user;
    }

    private Product ownedProduct(Long id, User wholesaler) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found."
                ));

        if (!product.getSupplier().getId().equals(wholesaler.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You cannot change another wholesaler's product image."
            );
        }

        return product;
    }
}
