package com.bizconnect.backend.dto;

import lombok.Data;

@Data
public class OrderRequest {

    private Long retailerId;
    private Long productId;
    private Integer quantity;
}