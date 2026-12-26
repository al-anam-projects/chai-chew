
package org.example.backend.Orders.service;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;

import org.example.backend.BusinessSettings.entity.BusinessSettings;
import org.example.backend.BusinessSettings.repo.BusinessSettingsRepository;

import org.example.backend.Customer.entity.Customer;
import org.example.backend.Product.entity.Product;
import org.example.backend.Product.repo.ProductRepository;

import org.example.backend.Orders.dto.*;
import org.example.backend.Orders.entity.*;
import org.example.backend.Orders.repo.OrderRepository;
import org.example.backend.Orders.repo.DailyOrderSequenceRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    private final BusinessSettingsRepository businessSettingsRepository;
    private final DailyOrderSequenceRepository dailyOrderSequenceRepository;

    private final EntityManager entityManager;

    private static final ZoneId SHOP_ZONE =
            ZoneId.of("Asia/Kolkata");

    private static final DateTimeFormatter BILL_DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd-MM-yyyy");

    // =========================================
    // CREATE NORMAL ORDER
    // =========================================

    public Order createOrder(
            CreateOrderRequest request,
            Customer customer,
            OrderSource source) {

        validateOrderRequest(request);

        if (source == null) {
            throw new IllegalArgumentException(
                    "Order source is required"
            );
        }

        // Generate bill number inside the backend.
        String billNumber = generateBillNumber();

        Order order = new Order();

        if (customer != null) {
            order.setCustomer(customer);
            order.setCustomerName(customer.getCustomerName());
            order.setPhoneNumber(customer.getPhoneNumber());
        } else {
            order.setCustomer(null);
            order.setCustomerName(
                    cleanText(request.getCustomerName())
            );
            order.setPhoneNumber(
                    cleanText(request.getPhoneNumber())
            );
        }

        order.setBillNumber(billNumber);
        order.setTrackingId(generateTrackingId());

        order.setOrderSource(source);
        order.setOrderStatus(OrderStatus.ACCEPTED);
        order.setPaymentStatus(PaymentStatus.UNPAID);
        order.setRefundAmount(BigDecimal.ZERO);

        BigDecimal totalSelling = BigDecimal.ZERO;
        BigDecimal totalPreparing = BigDecimal.ZERO;

        int maximumPreparationTime = 0;

        for (OrderItemRequest itemRequest : request.getItems()) {

            OrderItem orderItem = buildOrderItem(itemRequest);

            order.addItem(orderItem);

            totalSelling = totalSelling.add(
                    orderItem.getLineSellingTotal()
            );

            totalPreparing = totalPreparing.add(
                    orderItem.getLinePreparingTotal()
            );

            maximumPreparationTime = Math.max(
                    maximumPreparationTime,
                    orderItem.getPreparationTimeMinutes() == null
                            ? 0
                            : orderItem.getPreparationTimeMinutes()
            );
        }

        applyOrderTotals(
                order,
                totalSelling,
                totalPreparing,
                maximumPreparationTime
        );

        return orderRepository.save(order);
    }

    // =========================================
    // GENERATE DAILY BILL NUMBER
    // =========================================

    private String generateBillNumber() {

        LocalDate today = LocalDate.now(SHOP_ZONE);

        /*
         * Create today's sequence row if it does not exist.
         *
         * PostgreSQL ON CONFLICT prevents two simultaneous
         * first orders from inserting duplicate date rows.
         */
        entityManager.createNativeQuery("""
                INSERT INTO daily_order_sequences
                    (sequence_date, last_number)
                VALUES
                    (:date, 0)
                ON CONFLICT (sequence_date) DO NOTHING
                """)
                .setParameter("date", today)
                .executeUpdate();

        /*
         * Lock today's sequence row.
         * Other transactions must wait until this transaction commits.
         */
        DailyOrderSequence sequence =
                dailyOrderSequenceRepository
                        .findByDateForUpdate(today)
                        .orElseThrow(() ->
                                new IllegalStateException(
                                        "Unable to initialize daily bill sequence"
                                )
                        );

        long nextNumber = sequence.getLastNumber() + 1;

        sequence.setLastNumber(nextNumber);

        dailyOrderSequenceRepository.save(sequence);

        /*
         * Read the configured prefix from Business Settings.
         */
        BusinessSettings settings = businessSettingsRepository
                .findAll()
                .stream()
                .findFirst()
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Business Settings not found. Please configure Business Settings first."
                        )
                );

        String prefix = cleanText(settings.getInvoicePrefix());

        if (prefix == null) {
            throw new IllegalStateException(
                    "Bill number prefix is missing in Business Settings"
            );
        }

        prefix = prefix.toUpperCase(Locale.ROOT);

        String formattedDate = today.format(BILL_DATE_FORMAT);

        String formattedNumber = String.format(
                Locale.ROOT,
                "%05d",
                nextNumber
        );

        return prefix + "-"
                + formattedDate + "-"
                + formattedNumber;
    }

    // =========================================
    // ADMIN - EDIT EXISTING ORDER
    // =========================================

    public AdminOrderResponse updateOrder(
            Long orderId,
            UpdateOrderRequest request) {

        if (request == null ||
                request.getItems() == null ||
                request.getItems().isEmpty()) {

            throw new IllegalArgumentException(
                    "Order must contain at least one item"
            );
        }

        Order order = findOrderById(orderId);

        BigDecimal newTotalSelling = BigDecimal.ZERO;
        BigDecimal newTotalPreparing = BigDecimal.ZERO;

        int maximumPreparationTime = 0;

        List<OrderItem> newItems = new ArrayList<>();

        for (OrderItemRequest itemRequest : request.getItems()) {

            OrderItem item = buildOrderItem(itemRequest);

            newItems.add(item);

            newTotalSelling = newTotalSelling.add(
                    item.getLineSellingTotal()
            );

            newTotalPreparing = newTotalPreparing.add(
                    item.getLinePreparingTotal()
            );

            maximumPreparationTime = Math.max(
                    maximumPreparationTime,
                    item.getPreparationTimeMinutes() == null
                            ? 0
                            : item.getPreparationTimeMinutes()
            );
        }

        newTotalSelling = newTotalSelling.setScale(
                2,
                RoundingMode.HALF_UP
        );

        newTotalPreparing = newTotalPreparing.setScale(
                2,
                RoundingMode.HALF_UP
        );

        for (OrderItem oldItem :
                new ArrayList<>(order.getItems())) {

            order.removeItem(oldItem);
        }

        for (OrderItem newItem : newItems) {
            order.addItem(newItem);
        }

        applyOrderTotals(
                order,
                newTotalSelling,
                newTotalPreparing,
                maximumPreparationTime
        );

        // Preserve:
        // Bill number
        // Tracking ID
        // Order ID
        // Order status
        // Payment status
        // Refund information

        return toAdminResponse(orderRepository.save(order));
    }

    // =========================================
    // CUSTOMER ORDER HISTORY
    // =========================================

    @Transactional(readOnly = true)
    public Page<CustomerOrderResponse> getCustomerOrders(
            Long customerId,
            Pageable pageable) {

        if (customerId == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required"
            );
        }

        return orderRepository
                .findByCustomer_IdOrderByCreatedAtDesc(
                        customerId,
                        pageable
                )
                .map(this::toCustomerResponse);
    }

    // =========================================
    // CUSTOMER CURRENT ORDERS
    // =========================================

    @Transactional(readOnly = true)
    public Page<CustomerOrderResponse> getCustomerCurrentOrders(
            Long customerId,
            Pageable pageable) {

        if (customerId == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required"
            );
        }

        return orderRepository.findCustomerActiveOrders(
                customerId,
                List.of(
                        OrderStatus.COMPLETED,
                        OrderStatus.CANCELLED
                ),
                pageable
        ).map(this::toCustomerResponse);
    }

    // =========================================
    // CUSTOMER ORDER DETAILS
    // LOOKUP USING BILL NUMBER
    // =========================================

    @Transactional(readOnly = true)
    public CustomerOrderResponse getCustomerOrder(
            Long customerId,
            String billNumber) {

        if (customerId == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required"
            );
        }

        Order order = findOrderByBillNumber(billNumber);

        if (order.getCustomer() == null ||
                !order.getCustomer().getId().equals(customerId)) {

            throw new IllegalArgumentException(
                    "Order not found"
            );
        }

        return toCustomerResponse(order);
    }

    // =========================================
    // GUEST ORDER DETAILS
    // LOOKUP USING BILL NUMBER
    // =========================================

    @Transactional(readOnly = true)
    public CustomerOrderResponse getGuestOrder(
            String billNumber) {

        Order order = findOrderByBillNumber(billNumber);

        if (order.getCustomer() != null) {
            throw new IllegalArgumentException(
                    "Guest order not found"
            );
        }

        return toCustomerResponse(order);
    }

    // =========================================
    // ADMIN - GET ALL ORDERS
    // =========================================

    @Transactional(readOnly = true)
    public Page<AdminOrderResponse> getAdminOrders(
            Pageable pageable) {

        return orderRepository
                .findAllByOrderByCreatedAtDesc(pageable)
                .map(this::toAdminResponse);
    }

    // =========================================
    // ADMIN - GET ORDER BY ID
    // =========================================

    @Transactional(readOnly = true)
    public AdminOrderResponse getAdminOrder(Long orderId) {

        return toAdminResponse(findOrderById(orderId));
    }

    // =========================================
    // ADMIN - UPDATE ORDER STATUS
    // =========================================

    public AdminOrderResponse updateOrderStatus(
            Long orderId,
            UpdateOrderStatusRequest request) {

        if (request == null ||
                request.getOrderStatus() == null) {

            throw new IllegalArgumentException(
                    "Order status is required"
            );
        }

        Order order = findOrderById(orderId);

        OrderStatus newStatus = request.getOrderStatus();

        order.setOrderStatus(newStatus);

        if (newStatus == OrderStatus.CANCELLED) {

            if (order.getCancelledAt() == null) {
                order.setCancelledAt(LocalDateTime.now());
            }

        } else {
            order.setCancelledAt(null);
        }

        return toAdminResponse(orderRepository.save(order));
    }

    // =========================================
    // ADMIN - UPDATE PAYMENT STATUS
    // =========================================

    public AdminOrderResponse updatePaymentStatus(
            Long orderId,
            UpdatePaymentStatusRequest request) {

        if (request == null ||
                request.getPaymentStatus() == null) {

            throw new IllegalArgumentException(
                    "Payment status is required"
            );
        }

        Order order = findOrderById(orderId);

        order.setPaymentStatus(request.getPaymentStatus());

        return toAdminResponse(orderRepository.save(order));
    }

    // =========================================
    // ADMIN - RECORD FULL OR PARTIAL REFUND
    // =========================================

    public AdminOrderResponse refundOrder(
            Long orderId,
            BigDecimal refundAmount,
            String refundReason) {

        Order order = findOrderById(orderId);

        if (order.getPaymentStatus() != PaymentStatus.PAID &&
                order.getPaymentStatus() != PaymentStatus.PARTIALLY_REFUNDED) {

            throw new IllegalArgumentException(
                    "Only paid orders can be refunded"
            );
        }

        if (refundAmount == null ||
                refundAmount.compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "Refund amount must be greater than zero"
            );
        }

        if (refundReason == null || refundReason.isBlank()) {
            throw new IllegalArgumentException(
                    "Refund reason is required"
            );
        }

        if (order.getTotalSellingAmount() == null) {
            throw new IllegalArgumentException(
                    "Order total is unavailable"
            );
        }

        BigDecimal previousRefund = order.getRefundAmount() == null
                ? BigDecimal.ZERO
                : order.getRefundAmount();

        BigDecimal newRefundTotal = previousRefund
                .add(refundAmount)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal orderTotal = order.getTotalSellingAmount()
                .setScale(2, RoundingMode.HALF_UP);

        if (newRefundTotal.compareTo(orderTotal) > 0) {
            throw new IllegalArgumentException(
                    "Total refund cannot exceed the order amount"
            );
        }

        order.setRefundAmount(newRefundTotal);
        order.setRefundReason(refundReason.trim());
        order.setRefundedAt(LocalDateTime.now());

        if (newRefundTotal.compareTo(orderTotal) == 0) {

            order.setPaymentStatus(PaymentStatus.REFUNDED);

        } else {

            order.setPaymentStatus(
                    PaymentStatus.PARTIALLY_REFUNDED
            );
        }

        return toAdminResponse(orderRepository.save(order));
    }

    // =========================================
    // ADMIN - UPDATE PREPARATION ESTIMATE
    // =========================================

    public AdminOrderResponse updatePreparationEstimate(
            Long orderId,
            UpdatePreparationEstimateRequest request) {

        if (request == null ||
                request.getEstimatedPreparationMinutes() == null ||
                request.getEstimatedPreparationMinutes() <= 0 ||
                request.getEstimatedPreparationMinutes() > 240) {

            throw new IllegalArgumentException(
                    "Preparation estimate must be between 1 and 240 minutes"
            );
        }

        Order order = findOrderById(orderId);

        int minutes = request.getEstimatedPreparationMinutes();

        order.setEstimatedPreparationMinutes(minutes);

        order.setEstimatedReadyAt(
                LocalDateTime.now().plusMinutes(minutes)
        );

        return toAdminResponse(orderRepository.save(order));
    }

    // =========================================
    // BUILD ORDER ITEM
    // =========================================

    private OrderItem buildOrderItem(
            OrderItemRequest itemRequest) {

        if (itemRequest == null ||
                itemRequest.getProductId() == null ||
                itemRequest.getProductId() <= 0) {

            throw new IllegalArgumentException(
                    "Valid product ID is required"
            );
        }

        if (itemRequest.getQuantity() == null ||
                itemRequest.getQuantity() <= 0 ||
                itemRequest.getQuantity() > 100) {

            throw new IllegalArgumentException(
                    "Quantity must be between 1 and 100"
            );
        }

        Product product = productRepository
                .findById(itemRequest.getProductId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product not found: " +
                                        itemRequest.getProductId()
                        )
                );

        if (!Boolean.TRUE.equals(product.getActive()) ||
                !Boolean.TRUE.equals(product.getAvailable())) {

            throw new IllegalArgumentException(
                    product.getProductName() +
                            " is currently unavailable"
            );
        }

        if (product.getCategory() == null ||
                !Boolean.TRUE.equals(product.getCategory().getActive())) {

            throw new IllegalArgumentException(
                    product.getProductName() +
                            " belongs to an inactive category"
            );
        }

        BigDecimal sellingPrice = calculateFinalPrice(product);

        if (product.getPreparingCost() == null ||
                product.getPreparingCost().compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Invalid preparing cost for " +
                            product.getProductName()
            );
        }

        BigDecimal preparingCost = product.getPreparingCost()
                .setScale(2, RoundingMode.HALF_UP);

        int quantity = itemRequest.getQuantity();

        BigDecimal quantityAmount = BigDecimal.valueOf(quantity);

        BigDecimal lineSellingTotal = sellingPrice
                .multiply(quantityAmount)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal linePreparingTotal = preparingCost
                .multiply(quantityAmount)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal lineProfit = lineSellingTotal
                .subtract(linePreparingTotal)
                .setScale(2, RoundingMode.HALF_UP);

        OrderItem orderItem = new OrderItem();

        orderItem.setProduct(product);
        orderItem.setProductIdSnapshot(product.getId());
        orderItem.setProductName(product.getProductName());
        orderItem.setQuantity(quantity);

        orderItem.setSellingPrice(sellingPrice);
        orderItem.setPreparingCost(preparingCost);

        orderItem.setLineSellingTotal(lineSellingTotal);
        orderItem.setLinePreparingTotal(linePreparingTotal);
        orderItem.setLineProfit(lineProfit);

        Integer productPreparationTime =
                product.getPreparationTimeMinutes();

        int preparationTime = productPreparationTime == null
                ? 0
                : Math.max(0, productPreparationTime);

        orderItem.setPreparationTimeMinutes(preparationTime);

        return orderItem;
    }

    // =========================================
    // APPLY ORDER TOTALS
    // =========================================

    private void applyOrderTotals(
            Order order,
            BigDecimal totalSelling,
            BigDecimal totalPreparing,
            int maximumPreparationTime) {

        totalSelling = totalSelling.setScale(
                2,
                RoundingMode.HALF_UP
        );

        totalPreparing = totalPreparing.setScale(
                2,
                RoundingMode.HALF_UP
        );

        BigDecimal estimatedProfit = totalSelling
                .subtract(totalPreparing)
                .setScale(2, RoundingMode.HALF_UP);

        order.setTotalSellingAmount(totalSelling);
        order.setTotalPreparingCost(totalPreparing);
        order.setEstimatedProfit(estimatedProfit);

        if (maximumPreparationTime <= 0) {
            maximumPreparationTime = 5;
        }

        order.setEstimatedPreparationMinutes(
                maximumPreparationTime
        );

        order.setEstimatedReadyAt(
                LocalDateTime.now().plusMinutes(
                        maximumPreparationTime
                )
        );
    }

    // =========================================
    // FIND ORDER HELPERS
    // =========================================

    private Order findOrderById(Long orderId) {

        if (orderId == null) {
            throw new IllegalArgumentException(
                    "Order ID is required"
            );
        }

        return orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Order not found"
                        )
                );
    }

    private Order findOrderByBillNumber(String billNumber) {

        if (billNumber == null || billNumber.isBlank()) {
            throw new IllegalArgumentException(
                    "Bill number is required"
            );
        }

        return orderRepository
                .findByBillNumber(billNumber.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Order not found"
                        )
                );
    }

    // =========================================
    // CUSTOMER RESPONSE MAPPER
    // =========================================

    private CustomerOrderResponse toCustomerResponse(
            Order order) {

        return CustomerOrderResponse.builder()
                .id(order.getId())
                .billNumber(order.getBillNumber())

                // Tracking ID is internal.
                .totalSellingAmount(order.getTotalSellingAmount())

                .orderStatus(order.getOrderStatus().name())
                .paymentStatus(order.getPaymentStatus().name())

                .refundAmount(
                        order.getRefundAmount() == null
                                ? BigDecimal.ZERO
                                : order.getRefundAmount()
                )

                .refundedAt(order.getRefundedAt())
                .cancelledAt(order.getCancelledAt())

                .estimatedPreparationMinutes(
                        order.getEstimatedPreparationMinutes()
                )

                .estimatedReadyAt(order.getEstimatedReadyAt())
                .createdAt(order.getCreatedAt())

                .items(
                        order.getItems().stream()
                                .map(item ->
                                        CustomerOrderResponse
                                                .CustomerOrderItemResponse
                                                .builder()
                                                .productId(
                                                        item.getProductIdSnapshot()
                                                )
                                                .productName(
                                                        item.getProductName()
                                                )
                                                .quantity(
                                                        item.getQuantity()
                                                )
                                                .sellingPrice(
                                                        item.getSellingPrice()
                                                )
                                                .lineSellingTotal(
                                                        item.getLineSellingTotal()
                                                )
                                                .build()
                                )
                                .toList()
                )
                .build();
    }

    // =========================================
    // ADMIN RESPONSE MAPPER
    // =========================================

    private AdminOrderResponse toAdminResponse(Order order) {

        return AdminOrderResponse.builder()
                .id(order.getId())
                .billNumber(order.getBillNumber())
                .trackingId(order.getTrackingId())

                .customerName(order.getCustomerName())
                .phoneNumber(order.getPhoneNumber())
                .orderSource(order.getOrderSource().name())

                .totalSellingAmount(order.getTotalSellingAmount())
                .totalPreparingCost(order.getTotalPreparingCost())
                .estimatedProfit(order.getEstimatedProfit())

                .orderStatus(order.getOrderStatus().name())
                .paymentStatus(order.getPaymentStatus().name())

                .refundAmount(
                        order.getRefundAmount() == null
                                ? BigDecimal.ZERO
                                : order.getRefundAmount()
                )

                .refundReason(order.getRefundReason())
                .refundedAt(order.getRefundedAt())
                .cancelledAt(order.getCancelledAt())

                .estimatedPreparationMinutes(
                        order.getEstimatedPreparationMinutes()
                )

                .estimatedReadyAt(order.getEstimatedReadyAt())

                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())

                .items(
                        order.getItems().stream()
                                .map(item ->
                                        AdminOrderResponse
                                                .AdminOrderItemResponse
                                                .builder()
                                                .productId(
                                                        item.getProductIdSnapshot()
                                                )
                                                .productName(
                                                        item.getProductName()
                                                )
                                                .quantity(
                                                        item.getQuantity()
                                                )
                                                .sellingPrice(
                                                        item.getSellingPrice()
                                                )
                                                .preparingCost(
                                                        item.getPreparingCost()
                                                )
                                                .lineSellingTotal(
                                                        item.getLineSellingTotal()
                                                )
                                                .linePreparingTotal(
                                                        item.getLinePreparingTotal()
                                                )
                                                .lineProfit(
                                                        item.getLineProfit()
                                                )
                                                .build()
                                )
                                .toList()
                )
                .build();
    }

    // =========================================
    // VALIDATE ORDER REQUEST
    // =========================================

    private void validateOrderRequest(
            CreateOrderRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Order request is required"
            );
        }

        if (request.getItems() == null ||
                request.getItems().isEmpty()) {

            throw new IllegalArgumentException(
                    "Order must contain at least one item"
            );
        }
    }

    // =========================================
    // GENERATE INTERNAL TRACKING ID
    // =========================================

    private String generateTrackingId() {

        String trackingId;

        do {
            trackingId = UUID.randomUUID()
                    .toString()
                    .replace("-", "")
                    .substring(0, 16)
                    .toUpperCase();

        } while (
                orderRepository.existsByTrackingId(trackingId)
        );

        return trackingId;
    }

    // =========================================
    // CHECK ACTIVE DISCOUNT
    // =========================================

    private boolean isDiscountActive(Product product) {

        if (product.getDiscountType() == null ||
                product.getDiscountValue() == null ||
                product.getDiscountStartDate() == null ||
                product.getDiscountEndDate() == null) {

            return false;
        }

        LocalDateTime now = LocalDateTime.now();

        return !now.isBefore(product.getDiscountStartDate()) &&
                now.isBefore(product.getDiscountEndDate());
    }

    // =========================================
    // CALCULATE FINAL SELLING PRICE
    // =========================================

    private BigDecimal calculateFinalPrice(Product product) {

        BigDecimal sellingPrice = product.getSellingCost();

        if (sellingPrice == null ||
                sellingPrice.compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Invalid selling price for " +
                            product.getProductName()
            );
        }

        if (!isDiscountActive(product)) {
            return sellingPrice.setScale(
                    2,
                    RoundingMode.HALF_UP
            );
        }

        BigDecimal discount;

        if (product.getDiscountType() ==
                Product.DiscountType.PERCENTAGE) {

            discount = sellingPrice
                    .multiply(product.getDiscountValue())
                    .divide(
                            new BigDecimal("100"),
                            2,
                            RoundingMode.HALF_UP
                    );

        } else {

            discount = product.getDiscountValue();
        }

        if (discount.compareTo(BigDecimal.ZERO) < 0) {
            discount = BigDecimal.ZERO;
        }

        if (discount.compareTo(sellingPrice) > 0) {
            discount = sellingPrice;
        }

        return sellingPrice.subtract(discount)
                .setScale(2, RoundingMode.HALF_UP);
    }

    // =========================================
    // CLEAN OPTIONAL TEXT
    // =========================================

    private String cleanText(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}
