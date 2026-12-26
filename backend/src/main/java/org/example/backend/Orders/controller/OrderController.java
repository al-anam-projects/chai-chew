
package org.example.backend.Orders.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.backend.Customer.entity.Customer;
import org.example.backend.Customer.repo.CustomerRepository;

import org.example.backend.Orders.dto.*;
import org.example.backend.Orders.entity.Order;
import org.example.backend.Orders.entity.OrderSource;
import org.example.backend.Orders.service.OrderService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tea-shop")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final CustomerRepository customerRepository;

    // =========================================
    // GUEST - CREATE QR ORDER
    // =========================================

    @PostMapping("/public/orders")
    public ResponseEntity<CustomerOrderResponse> createGuestOrder(
            @Valid @RequestBody CreateOrderRequest request) {

        Order order = orderService.createOrder(
                request,
                null,
                OrderSource.QR
        );

        CustomerOrderResponse response =
                orderService.getGuestOrder(order.getBillNumber());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // =========================================
    // CUSTOMER - CREATE QR ORDER
    // =========================================

    @PostMapping("/customer/orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerOrderResponse> createCustomerOrder(
            @Valid @RequestBody CreateOrderRequest request,
            @AuthenticationPrincipal(expression = "id") Long customerId) {

        Customer customer = customerRepository
                .findByIdAndActiveTrue(customerId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Customer account not found"
                        )
                );

        Order order = orderService.createOrder(
                request,
                customer,
                OrderSource.QR
        );

        CustomerOrderResponse response =
                orderService.getCustomerOrder(
                        customerId,
                        order.getBillNumber()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // =========================================
    // ADMIN - CREATE NORMAL ORDER
    // =========================================

    @PostMapping("/admin/orders")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<AdminOrderResponse> createAdminOrder(
            @Valid @RequestBody CreateOrderRequest request) {

        Order order = orderService.createOrder(
                request,
                null,
                OrderSource.ADMIN
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(orderService.getAdminOrder(order.getId()));
    }

    // =========================================
    // CUSTOMER - GET ORDER HISTORY
    // =========================================

    @GetMapping("/customer/orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Page<CustomerOrderResponse>> getCustomerOrders(
            @AuthenticationPrincipal(expression = "id") Long customerId,
            @PageableDefault(size = 20) Pageable pageable) {

        return ResponseEntity.ok(
                orderService.getCustomerOrders(customerId, pageable)
        );
    }

    // =========================================
    // CUSTOMER - GET CURRENT ORDERS
    // =========================================

    @GetMapping("/customer/orders/current")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<Page<CustomerOrderResponse>> getCurrentOrders(
            @AuthenticationPrincipal(expression = "id") Long customerId,
            @PageableDefault(size = 20) Pageable pageable) {

        return ResponseEntity.ok(
                orderService.getCustomerCurrentOrders(
                        customerId,
                        pageable
                )
        );
    }

    // =========================================
    // CUSTOMER - GET OWN ORDER DETAILS
    // LOOKUP USING BILL NUMBER
    // =========================================

    @GetMapping("/customer/orders/{billNumber}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerOrderResponse> getCustomerOrder(
            @AuthenticationPrincipal(expression = "id") Long customerId,
            @PathVariable String billNumber) {

        return ResponseEntity.ok(
                orderService.getCustomerOrder(
                        customerId,
                        billNumber
                )
        );
    }

    // =========================================
    // GUEST - TRACK ORDER
    // LOOKUP USING BILL NUMBER
    // =========================================

    @GetMapping("/public/orders/{billNumber}")
    public ResponseEntity<CustomerOrderResponse> trackGuestOrder(
            @PathVariable String billNumber) {

        return ResponseEntity.ok(
                orderService.getGuestOrder(billNumber)
        );
    }

    // =========================================
    // ADMIN - GET ALL ORDERS
    // =========================================

    @GetMapping("/admin/orders")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<Page<AdminOrderResponse>> getAllOrders(
            @PageableDefault(size = 20) Pageable pageable) {

        return ResponseEntity.ok(
                orderService.getAdminOrders(pageable)
        );
    }

    // =========================================
    // ADMIN - GET ORDER DETAILS
    // =========================================

    @GetMapping("/admin/orders/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<AdminOrderResponse> getAdminOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                orderService.getAdminOrder(id)
        );
    }

    // =========================================
    // ADMIN - UPDATE ORDER STATUS
    // =========================================

    @PatchMapping("/admin/orders/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<AdminOrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        return ResponseEntity.ok(
                orderService.updateOrderStatus(id, request)
        );
    }

    // =========================================
    // ADMIN - UPDATE PAYMENT STATUS
    // =========================================

    @PatchMapping("/admin/orders/{id}/payment")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<AdminOrderResponse> updatePaymentStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePaymentStatusRequest request) {

        return ResponseEntity.ok(
                orderService.updatePaymentStatus(id, request)
        );
    }

    // =========================================
    // ADMIN - EDIT ORDER
    // =========================================

    @PutMapping("/admin/orders/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<AdminOrderResponse> updateOrder(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderRequest request) {

        return ResponseEntity.ok(
                orderService.updateOrder(id, request)
        );
    }

    // =========================================
    // ADMIN - RECORD FULL OR PARTIAL REFUND
    // =========================================

    @PatchMapping("/admin/orders/{id}/refund")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<AdminOrderResponse> refundOrder(
            @PathVariable Long id,
            @Valid @RequestBody RefundOrderRequest request) {

        return ResponseEntity.ok(
                orderService.refundOrder(
                        id,
                        request.getRefundAmount(),
                        request.getRefundReason()
                )
        );
    }

    // =========================================
    // ADMIN - UPDATE PREPARATION ESTIMATE
    // =========================================

    @PatchMapping("/admin/orders/{id}/estimate")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUBADMIN')")
    public ResponseEntity<AdminOrderResponse> updatePreparationEstimate(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePreparationEstimateRequest request) {

        return ResponseEntity.ok(
                orderService.updatePreparationEstimate(id, request)
        );
    }
}
