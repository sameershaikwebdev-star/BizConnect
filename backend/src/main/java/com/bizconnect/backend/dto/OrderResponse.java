package com.bizconnect.backend.dto;

import com.bizconnect.backend.entity.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class OrderResponse {

    private Long orderId;

    private String retailerName;
    private String supplierName;

    private String productName;

    private Integer quantity;

    private Double price;
    private Double totalAmount;

    private OrderStatus status;

    private LocalDateTime createdAt;
}