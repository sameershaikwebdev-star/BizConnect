package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.OrderRequest;
import com.bizconnect.backend.dto.OrderResponse;
import com.bizconnect.backend.entity.Order;
import com.bizconnect.backend.entity.OrderItem;
import com.bizconnect.backend.entity.OrderStatus;
import com.bizconnect.backend.entity.Product;
import com.bizconnect.backend.entity.User;
import com.bizconnect.backend.repository.OrderItemRepository;
import com.bizconnect.backend.repository.OrderRepository;
import com.bizconnect.backend.repository.ProductRepository;
import com.bizconnect.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final NotificationService notificationService;


    // =========================================================
    // CREATE ORDER
    // =========================================================

    @Override
    @Transactional
    public OrderResponse createOrder(OrderRequest request) {

        // ---------------------------------------------------------
        // VALIDATE REQUEST
        // ---------------------------------------------------------

        if (request == null) {
            throw new RuntimeException("Order request cannot be null");
        }

        if (request.getRetailerId() == null) {
            throw new RuntimeException("Retailer ID is required");
        }

        if (request.getProductId() == null) {
            throw new RuntimeException("Product ID is required");
        }

        if (request.getQuantity() == null ||
                request.getQuantity() <= 0) {

            throw new RuntimeException(
                    "Quantity must be greater than 0"
            );
        }


        // ---------------------------------------------------------
        // FIND RETAILER
        // ---------------------------------------------------------

        User retailer = userRepository
                .findById(request.getRetailerId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Retailer not found"
                        )
                );


        // ---------------------------------------------------------
        // FIND PRODUCT
        // ---------------------------------------------------------

        Product product = productRepository
                .findById(request.getProductId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found"
                        )
                );


        // ---------------------------------------------------------
        // SUPPLIER
        // ---------------------------------------------------------

        User supplier = product.getSupplier();

        if (supplier == null) {
            throw new RuntimeException(
                    "Product does not have a supplier"
            );
        }


        // ---------------------------------------------------------
        // STOCK VALIDATION
        // ---------------------------------------------------------

        int requestedQuantity =
                request.getQuantity();

        int currentStock =
                product.getQuantity();


        if (currentStock <= 0) {
            throw new RuntimeException(
                    "Product is out of stock"
            );
        }


        if (requestedQuantity > currentStock) {

            throw new RuntimeException(
                    "Insufficient stock. Available: "
                            + currentStock
            );
        }


        // ---------------------------------------------------------
        // CALCULATE TOTAL
        // ---------------------------------------------------------

        double totalAmount =
                product.getPrice()
                        * requestedQuantity;


        // ---------------------------------------------------------
        // CREATE ORDER
        // ---------------------------------------------------------

        Order order = Order.builder()
                .retailer(retailer)
                .supplier(supplier)
                .status(OrderStatus.PENDING)
                .totalAmount(totalAmount)
                .createdAt(LocalDateTime.now())
                .build();


        Order savedOrder =
                orderRepository.save(order);


        // ---------------------------------------------------------
        // CREATE ORDER ITEM
        // ---------------------------------------------------------

        OrderItem orderItem = OrderItem.builder()
                .order(savedOrder)
                .product(product)
                .quantity(requestedQuantity)
                .price(product.getPrice())
                .build();


        OrderItem savedOrderItem =
                orderItemRepository.save(orderItem);


        // ---------------------------------------------------------
        // ⭐ DECREASE INVENTORY
        // ---------------------------------------------------------

        int remainingStock =
                currentStock - requestedQuantity;

        product.setQuantity(remainingStock);


        // Save + flush immediately
        productRepository.saveAndFlush(product);


        // ---------------------------------------------------------
        // NOTIFICATION → RETAILER
        // ---------------------------------------------------------

        notificationService.createNotification(
                retailer.getId(),
                "ORDER",
                "Order placed successfully",
                "Your order for "
                        + product.getName()
                        + " has been placed successfully."
        );


        // ---------------------------------------------------------
        // NOTIFICATION → WHOLESALER
        // ---------------------------------------------------------

        notificationService.createNotification(
                supplier.getId(),
                "ORDER",
                "New order received",
                retailer.getName()
                        + " placed an order for "
                        + product.getName()
                        + "."
        );


        // ---------------------------------------------------------
        // RETURN
        // ---------------------------------------------------------

        return convertToResponse(
                savedOrder,
                savedOrderItem
        );
    }


    // =========================================================
    // GET RETAILER ORDERS
    // =========================================================

    @Override
    public List<OrderResponse> getMyOrders(
            Long retailerId
    ) {

        User retailer = userRepository
                .findById(retailerId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Retailer not found"
                        )
                );


        return orderRepository
                .findByRetailer(retailer)
                .stream()
                .map(order -> {

                    OrderItem item =
                            getOrderItem(order.getId());

                    return convertToResponse(
                            order,
                            item
                    );
                })
                .toList();
    }


    // =========================================================
    // GET WHOLESALER INCOMING ORDERS
    // =========================================================

    @Override
    public List<OrderResponse> getIncomingOrders(
            Long supplierId
    ) {

        User supplier = userRepository
                .findById(supplierId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Supplier not found"
                        )
                );


        return orderRepository
                .findBySupplier(supplier)
                .stream()
                .map(order -> {

                    OrderItem item =
                            getOrderItem(order.getId());

                    return convertToResponse(
                            order,
                            item
                    );
                })
                .toList();
    }


    // =========================================================
    // ACCEPT ORDER
    // =========================================================

    @Override
    @Transactional
    public OrderResponse acceptOrder(
            Long orderId
    ) {

        Order order =
                getOrder(orderId);


        // Only pending orders can be accepted.

        if (order.getStatus() !=
                OrderStatus.PENDING) {

            throw new RuntimeException(
                    "Only pending orders can be accepted"
            );
        }


        order.setStatus(
                OrderStatus.ACCEPTED
        );


        Order savedOrder =
                orderRepository.save(order);


        // -----------------------------------------------------
        // Notify retailer
        // -----------------------------------------------------

        notificationService.createNotification(
                order.getRetailer().getId(),
                "ORDER",
                "Order accepted",
                "Your order #"
                        + order.getId()
                        + " has been accepted by "
                        + order.getSupplier().getName()
        );


        OrderItem item =
                getOrderItem(orderId);


        return convertToResponse(
                savedOrder,
                item
        );
    }


    // =========================================================
    // REJECT ORDER
    // =========================================================

    @Override
    @Transactional
    public OrderResponse rejectOrder(
            Long orderId
    ) {

        Order order =
                getOrder(orderId);


        // Only pending orders can be rejected.

        if (order.getStatus() !=
                OrderStatus.PENDING) {

            throw new RuntimeException(
                    "Only pending orders can be rejected"
            );
        }


        // -----------------------------------------------------
        // Get order item
        // -----------------------------------------------------

        OrderItem item =
                getOrderItem(orderId);


        // -----------------------------------------------------
        // RESTORE STOCK
        //
        // Stock was reserved/decreased when the order
        // was placed.
        //
        // If wholesaler rejects the order, return
        // that quantity back to inventory.
        // -----------------------------------------------------

        if (item != null &&
                item.getProduct() != null) {

            Product product =
                    item.getProduct();


            product.setQuantity(
                    product.getQuantity()
                            + item.getQuantity()
            );


            productRepository.save(product);
        }


        // -----------------------------------------------------
        // Change order status
        // -----------------------------------------------------

        order.setStatus(
                OrderStatus.REJECTED
        );


        Order savedOrder =
                orderRepository.save(order);


        // -----------------------------------------------------
        // Notify retailer
        // -----------------------------------------------------

        notificationService.createNotification(
                order.getRetailer().getId(),
                "ORDER",
                "Order rejected",
                "Your order #"
                        + order.getId()
                        + " has been rejected by "
                        + order.getSupplier().getName()
        );


        return convertToResponse(
                savedOrder,
                item
        );
    }


    // =========================================================
    // FIND ORDER
    // =========================================================

    private Order getOrder(
            Long orderId
    ) {

        return orderRepository
                .findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found"
                        )
                );
    }


    // =========================================================
    // FIND ORDER ITEM
    // =========================================================

    private OrderItem getOrderItem(
            Long orderId
    ) {

        return orderItemRepository
                .findAll()
                .stream()
                .filter(item ->
                        item.getOrder()
                                .getId()
                                .equals(orderId)
                )
                .findFirst()
                .orElse(null);
    }


    // =========================================================
    // CONVERT ENTITY → RESPONSE
    // =========================================================

    private OrderResponse convertToResponse(
            Order order,
            OrderItem item
    ) {

        return OrderResponse.builder()

                .orderId(
                        order.getId()
                )

                .retailerName(
                        order.getRetailer()
                                .getName()
                )

                .supplierName(
                        order.getSupplier()
                                .getName()
                )

                .productName(
                        item != null &&
                                item.getProduct() != null
                                ? item.getProduct()
                                  .getName()
                                : null
                )

                .quantity(
                        item != null
                                ? item.getQuantity()
                                : null
                )

                .price(
                        item != null
                                ? item.getPrice()
                                : null
                )

                .totalAmount(
                        order.getTotalAmount()
                )

                .status(
                        order.getStatus()
                )

                .createdAt(
                        order.getCreatedAt()
                )

                .build();
    }
}