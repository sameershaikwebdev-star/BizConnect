package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.ProductRequest;
import com.bizconnect.backend.dto.ProductResponse;

import java.util.List;

public interface ProductService {

    ProductResponse createProduct(ProductRequest request);

    List<ProductResponse> getAllProducts();

    ProductResponse getProductById(Long id);

    List<ProductResponse> searchProducts(String name);

    ProductResponse updateProduct(Long id, ProductRequest request);

    void deleteProduct(Long id, Long supplierId);
}