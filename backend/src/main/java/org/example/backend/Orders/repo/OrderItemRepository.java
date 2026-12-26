package org.example.backend.Orders.repo;

import org.example.backend.Orders.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    // FIND ITEMS BY ORDER
    List<OrderItem> findByOrder_Id(Long orderId);


    // FIND ITEMS BY PRODUCT
    List<OrderItem> findByProduct_Id(Long productId);


    // FIND ITEMS BY MULTIPLE ORDERS
    List<OrderItem> findByOrder_IdIn(List<Long> orderIds);


    // COUNT ITEMS IN AN ORDER
    long countByOrder_Id(Long orderId);

}