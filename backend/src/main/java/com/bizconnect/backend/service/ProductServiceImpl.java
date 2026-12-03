package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.ProductRequest;
import com.bizconnect.backend.dto.ProductResponse;
import com.bizconnect.backend.entity.Product;
import com.bizconnect.backend.entity.Role;
import com.bizconnect.backend.entity.User;
import com.bizconnect.backend.repository.ProductRepository;
import com.bizconnect.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.io.IOException;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductImageStorageService imageStorage;

    @Override
    public ProductResponse createProduct(ProductRequest request) {

        if (request.getSupplierId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Supplier ID is required"
            );
        }

        User supplier = userRepository
                .findById(request.getSupplierId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Supplier not found"
                        )
                );

        if (supplier.getRole() != Role.WHOLESALER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only wholesalers can create products"
            );
        }

        validateProduct(request);

        Product product = Product.builder()
                .name(request.getName().trim())
                .description(request.getDescription())
                .price(request.getPrice())
                .quantity(request.getQuantity())
                .category(request.getCategory())
                .location(request.getLocation())
                .supplier(supplier)
                .build();

        return convertToResponse(
                productRepository.save(product)
        );
    }

    @Override
    public List<ProductResponse> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Override
    public ProductResponse getProductById(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );

        return convertToResponse(product);
    }

    @Override
    public List<ProductResponse> searchProducts(String name) {

        return productRepository
                .findByNameContainingIgnoreCase(name)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Override
    public ProductResponse updateProduct(
            Long id,
            ProductRequest request
    ) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );

        if (request.getSupplierId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Supplier ID is required"
            );
        }

        if (!product.getSupplier()
                .getId()
                .equals(request.getSupplierId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot update another supplier's product"
            );
        }

        validateProduct(request);

        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setCategory(request.getCategory());
        product.setLocation(request.getLocation());

        return convertToResponse(
                productRepository.save(product)
        );
    }

    @Override
    public void deleteProduct(
            Long id,
            Long supplierId
    ) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );

        if (!product.getSupplier()
                .getId()
                .equals(supplierId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot delete another supplier's product"
            );
        }

        productRepository.delete(product);

        if (product.getImagePublicId() != null) {
            try {
                imageStorage.delete(product.getImagePublicId());
            } catch (IOException ignored) {
                // Product deletion must not be blocked by a temporary storage cleanup failure.
            }
        }
    }

    private void validateProduct(ProductRequest request) {

        if (request.getName() == null ||
                request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product name is required"
            );
        }

        if (request.getPrice() == null ||
                request.getPrice() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Price must be greater than 0"
            );
        }

        if (request.getQuantity() == null ||
                request.getQuantity() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity cannot be negative"
            );
        }
    }

    private ProductResponse convertToResponse(
            Product product
    ) {

        User supplier = product.getSupplier();

        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .quantity(product.getQuantity())
                .category(product.getCategory())
                .location(product.getLocation())
                .imageUrl(product.getImageUrl())
                .supplierId(supplier.getId())
                .supplierName(supplier.getName())
                .businessName(supplier.getBusinessName())
                .build();
    }
}