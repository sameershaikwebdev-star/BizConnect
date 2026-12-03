package com.bizconnect.backend.controller;

import com.bizconnect.backend.dto.OrderRequest;
import com.bizconnect.backend.dto.OrderResponse;
import com.bizconnect.backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "${app.frontend-origin:http://localhost:5173}")
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @RequestBody OrderRequest request) {

        return ResponseEntity.ok(
                orderService.createOrder(request)
        );
    }

    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            @RequestParam Long retailerId) {

        return ResponseEntity.ok(
                orderService.getMyOrders(retailerId)
        );
    }

    @GetMapping("/incoming")
    public ResponseEntity<List<OrderResponse>> getIncomingOrders(
            @RequestParam Long supplierId) {

        return ResponseEntity.ok(
                orderService.getIncomingOrders(supplierId)
        );
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<OrderResponse> acceptOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                orderService.acceptOrder(id)
        );
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<OrderResponse> rejectOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                orderService.rejectOrder(id)
        );
    }
}