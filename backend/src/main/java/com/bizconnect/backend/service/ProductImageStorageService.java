package com.bizconnect.backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class ProductImageStorageService {

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;

    public ProductImageStorageService(
            @Value("${cloudinary.cloud-name:}") String cloudName,
            @Value("${cloudinary.api-key:}") String apiKey,
            @Value("${cloudinary.api-secret:}") String apiSecret
    ) {
        this.cloudName = cloudName;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
    }

    private Cloudinary client() {
        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) {
            throw new IllegalStateException(
                    "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET."
            );
        }

        return new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true
        ));
    }

    public UploadedImage upload(MultipartFile file) throws IOException {
        Map<?, ?> result = client().uploader().upload(
                file.getBytes(),
                ObjectUtils.asMap(
                        "folder", "bizconnect/products",
                        "resource_type", "image"
                )
        );

        return new UploadedImage(
                String.valueOf(result.get("secure_url")),
                String.valueOf(result.get("public_id"))
        );
    }

    public void delete(String publicId) throws IOException {
        if (publicId == null || publicId.isBlank()) {
            return;
        }

        client().uploader().destroy(
                publicId,
                ObjectUtils.asMap("resource_type", "image")
        );
    }

    public record UploadedImage(String url, String publicId) {}
}
