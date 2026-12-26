
package org.example.backend.Orders.repo;

import org.example.backend.Orders.entity.Order;
import org.example.backend.Orders.entity.OrderStatus;
import org.example.backend.Orders.entity.PaymentStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    // =========================================
    // BILL NUMBER
    // =========================================

    Optional<Order> findByBillNumber(String billNumber);

    boolean existsByBillNumber(String billNumber);

    // =========================================
    // INTERNAL TRACKING
    // =========================================

    Optional<Order> findByTrackingId(String trackingId);

    boolean existsByTrackingId(String trackingId);

    // =========================================
    // CUSTOMER ORDER HISTORY
    // =========================================

    Page<Order> findByCustomer_IdOrderByCreatedAtDesc(
            Long customerId,
            Pageable pageable
    );

    // =========================================
    // CUSTOMER ORDERS BY STATUS
    // =========================================

    Page<Order> findByCustomer_IdAndOrderStatusOrderByCreatedAtDesc(
            Long customerId,
            OrderStatus orderStatus,
            Pageable pageable
    );

    // =========================================
    // CUSTOMER ACTIVE ORDERS
    // Excludes COMPLETED and CANCELLED
    // =========================================

    @Query("""
        SELECT o FROM Order o
        WHERE o.customer.id = :customerId
        AND o.orderStatus NOT IN :statuses
        ORDER BY o.createdAt DESC
    """)
    Page<Order> findCustomerActiveOrders(
            @Param("customerId") Long customerId,
            @Param("statuses") List<OrderStatus> statuses,
            Pageable pageable
    );

    // =========================================
    // GUEST ORDERS
    // =========================================

    Page<Order> findByCustomerIsNullOrderByCreatedAtDesc(
            Pageable pageable
    );

    // =========================================
    // ALL ORDERS
    // =========================================

    Page<Order> findAllByOrderByCreatedAtDesc(
            Pageable pageable
    );

    // =========================================
    // ORDERS BY STATUS
    // =========================================

    Page<Order> findByOrderStatusOrderByCreatedAtDesc(
            OrderStatus orderStatus,
            Pageable pageable
    );

    // =========================================
    // CANCELLED ORDERS
    // =========================================

    Page<Order> findByOrderStatusOrderByCancelledAtDesc(
            OrderStatus orderStatus,
            Pageable pageable
    );

    // =========================================
    // ORDERS BY PAYMENT STATUS
    // =========================================

    Page<Order> findByPaymentStatusOrderByUpdatedAtDesc(
            PaymentStatus paymentStatus,
            Pageable pageable
    );

    // =========================================
    // CUSTOMER ORDERS EXCLUDING A STATUS
    // =========================================

    Page<Order> findByCustomer_IdAndOrderStatusNotOrderByCreatedAtDesc(
            Long customerId,
            OrderStatus orderStatus,
            Pageable pageable
    );

    // =========================================
    // SALES ORDERS EXCLUDING A STATUS
    // =========================================

    Page<Order> findByOrderStatusNotOrderByCreatedAtDesc(
            OrderStatus orderStatus,
            Pageable pageable
    );

    // =========================================
    // COUNT ORDERS BY STATUS
    // =========================================

    long countByOrderStatus(OrderStatus orderStatus);

    // =========================================
    // COUNT ORDERS BY PAYMENT STATUS
    // =========================================

    long countByPaymentStatus(PaymentStatus paymentStatus);

    // =========================================
    // COUNT CUSTOMER ORDERS
    // =========================================

    long countByCustomer_Id(Long customerId);

    // =========================================
    // COUNT GUEST ORDERS
    // =========================================

    long countByCustomerIsNull();
}
