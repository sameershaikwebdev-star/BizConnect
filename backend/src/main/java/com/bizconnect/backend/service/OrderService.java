package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.OrderRequest;
import com.bizconnect.backend.dto.OrderResponse;

import java.util.List;

public interface OrderService {

    OrderResponse createOrder(OrderRequest request);

    List<OrderResponse> getMyOrders(Long retailerId);

    List<OrderResponse> getIncomingOrders(Long supplierId);

    OrderResponse acceptOrder(Long orderId);

    OrderResponse rejectOrder(Long orderId);
}