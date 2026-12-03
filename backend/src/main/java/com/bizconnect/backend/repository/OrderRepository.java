package com.bizconnect.backend.repository;

import com.bizconnect.backend.entity.Order;
import com.bizconnect.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByRetailer(User retailer);

    List<Order> findBySupplier(User supplier);
}