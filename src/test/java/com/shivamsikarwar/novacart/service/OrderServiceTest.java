package com.shivamsikarwar.novacart.service;

import com.shivamsikarwar.novacart.dto.OrderRequestDto;
import com.shivamsikarwar.novacart.dto.OrderItemRequestDto;
import org.mockito.ArgumentCaptor;
import java.math.BigDecimal;
import com.shivamsikarwar.novacart.dto.OrderResponseDto;
import com.shivamsikarwar.novacart.entity.*;
import com.shivamsikarwar.novacart.exception.InvalidOrderStatusException;
import com.shivamsikarwar.novacart.exception.ResourceNotFoundException;
import com.shivamsikarwar.novacart.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AddressRepository addressRepository;

    @Mock
    private CartRepository cartRepository;

    @InjectMocks
    private OrderService orderService;

    @Mock
    private PaymentRepository paymentRepository;

    @BeforeEach
    void setUpSecurityContext() {

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        "user1",
                        null,
                        java.util.List.of()
                )
        );
    }

    @Test
    void userCannotAccessAnotherUsersOrder() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(orderRepository.findByIdAndUserId(100L, 1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> orderService.getMyOrder(100L)
        );

        verify(orderRepository)
                .findByIdAndUserId(100L, 1L);
    }

    @Test
    void userCanAccessOwnOrder() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(orderRepository.findByIdAndUserId(100L, 1L))
                .thenReturn(Optional.of(order));

        OrderResponseDto response =
                orderService.getMyOrder(100L);

        assertNotNull(response);
        assertEquals(100L, response.getId());
        assertEquals(1L, response.getUserId());

        verify(orderRepository)
                .findByIdAndUserId(100L, 1L);
    }

    @Test
    void userCannotCancelAnotherUsersOrder() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(orderRepository.findByIdAndUserId(100L, 1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> orderService.cancelOrder(100L)
        );

        verify(orderRepository)
                .findByIdAndUserId(100L, 1L);

        verify(orderRepository, never())
                .save(any(Order.class));
    }

    @Test
    void userCanCancelOwnPendingOrder() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        Product product = new Product();
        product.setId(10L);
        product.setStock(5);

        OrderItem item = new OrderItem();
        item.setProduct(product);
        item.setQuantity(2);

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.getItems().add(item);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setMethod(PaymentMethod.COD);
        payment.setStatus(PaymentStatus.PENDING);
        payment.setAmount(new java.math.BigDecimal("200.00"));

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(orderRepository.findByIdAndUserId(100L, 1L))
                .thenReturn(Optional.of(order));

        when(paymentRepository.findByOrder_Id(100L))
                .thenReturn(Optional.of(payment));

        when(paymentRepository.save(payment))
                .thenReturn(payment);

        when(orderRepository.save(order))
                .thenReturn(order);

        OrderResponseDto response =
                orderService.cancelOrder(100L);

        assertNotNull(response);
        assertEquals(OrderStatus.CANCELLED, order.getStatus());
        assertEquals(7, product.getStock());

        verify(orderRepository)
                .save(order);

        assertEquals(PaymentStatus.CANCELLED, payment.getStatus());

        verify(paymentRepository).save(payment);
    }

    @Test
    void userCannotCancelNonPendingOrder() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.CONFIRMED);

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(orderRepository.findByIdAndUserId(100L, 1L))
                .thenReturn(Optional.of(order));

        assertThrows(
                InvalidOrderStatusException.class,
                () -> orderService.cancelOrder(100L)
        );

        verify(orderRepository, never())
                .save(any(Order.class));
    }

    @Test
    void pendingOrderCanBeConfirmed() {

        User user = new User();
        user.setId(1L);

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);

        when(orderRepository.findById(100L))
                .thenReturn(Optional.of(order));

        when(orderRepository.save(order))
                .thenReturn(order);

        OrderResponseDto response =
                orderService.updateOrderStatus(
                        100L,
                        OrderStatus.CONFIRMED
                );

        assertNotNull(response);
        assertEquals(
                OrderStatus.CONFIRMED,
                order.getStatus()
        );

        verify(orderRepository).save(order);
    }

    @Test
    void confirmedOrderCanBeShipped() {

        User user = new User();
        user.setId(1L);

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.CONFIRMED);

        when(orderRepository.findById(100L))
                .thenReturn(Optional.of(order));

        when(orderRepository.save(order))
                .thenReturn(order);

        OrderResponseDto response =
                orderService.updateOrderStatus(
                        100L,
                        OrderStatus.SHIPPED
                );

        assertNotNull(response);
        assertEquals(
                OrderStatus.SHIPPED,
                order.getStatus()
        );

        verify(orderRepository).save(order);
    }

    @Test
    void shippedOrderCanBeDelivered() {

        User user = new User();
        user.setId(1L);

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.SHIPPED);

        when(orderRepository.findById(100L))
                .thenReturn(Optional.of(order));

        when(orderRepository.save(order))
                .thenReturn(order);

        OrderResponseDto response =
                orderService.updateOrderStatus(
                        100L,
                        OrderStatus.DELIVERED
                );

        assertNotNull(response);
        assertEquals(
                OrderStatus.DELIVERED,
                order.getStatus()
        );

        verify(orderRepository).save(order);
    }

    @Test
    void invalidOrderStatusTransitionIsRejected() {

        User user = new User();
        user.setId(1L);

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.CONFIRMED);

        when(orderRepository.findById(100L))
                .thenReturn(Optional.of(order));

        assertThrows(
                InvalidOrderStatusException.class,
                () -> orderService.updateOrderStatus(
                        100L,
                        OrderStatus.DELIVERED
                )
        );

        verify(orderRepository, never())
                .save(any(Order.class));
    }

    @Test
    void deliveredOrderCannotChangeStatus() {

        User user = new User();
        user.setId(1L);

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.DELIVERED);

        when(orderRepository.findById(100L))
                .thenReturn(Optional.of(order));

        assertThrows(
                InvalidOrderStatusException.class,
                () -> orderService.updateOrderStatus(
                        100L,
                        OrderStatus.SHIPPED
                )
        );

        verify(orderRepository, never())
                .save(any(Order.class));
    }

    @Test
    void cancelledOrderCannotChangeStatus() {

        User user = new User();
        user.setId(1L);

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);
        order.setStatus(OrderStatus.CANCELLED);

        when(orderRepository.findById(100L))
                .thenReturn(Optional.of(order));

        assertThrows(
                InvalidOrderStatusException.class,
                () -> orderService.updateOrderStatus(
                        100L,
                        OrderStatus.CONFIRMED
                )
        );

        verify(orderRepository, never())
                .save(any(Order.class));
    }

    @Test
    void updateOrderStatusThrowsWhenOrderDoesNotExist() {

        when(orderRepository.findById(999L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> orderService.updateOrderStatus(
                        999L,
                        OrderStatus.CONFIRMED
                )
        );

        verify(orderRepository, never())
                .save(any(Order.class));
    }


    @Test
    void userCanCreateCodOrderAndPayment() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        Address address = new Address();
        address.setId(20L);
        address.setUser(user);
        address.setFullName("Test User");
        address.setPhone("9876543210");
        address.setAddressLine("Test Street");
        address.setCity("Gwalior");
        address.setState("Madhya Pradesh");
        address.setPostalCode("474001");
        address.setCountry("India");
        address.setType(AddressType.HOME);

        Product product = new Product();
        product.setId(10L);
        product.setName("Test Product");
        product.setPrice(new BigDecimal("125.50"));
        product.setStock(10);

        OrderItemRequestDto itemRequest = new OrderItemRequestDto();
        itemRequest.setProductId(10L);
        itemRequest.setQuantity(2);

        OrderRequestDto request = new OrderRequestDto();
        request.setAddressId(20L);
        request.setPaymentMethod(PaymentMethod.COD);
        request.setItems(java.util.List.of(itemRequest));

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(addressRepository.findByIdAndUserId(20L, 1L))
                .thenReturn(Optional.of(address));

        when(productRepository.findById(10L))
                .thenReturn(Optional.of(product));

        when(orderRepository.save(any(Order.class)))
                .thenAnswer(invocation -> {
                    Order order = invocation.getArgument(0);
                    order.setId(100L);
                    return order;
                });

        when(cartRepository.findByUserId(1L))
                .thenReturn(Optional.empty());

        OrderResponseDto response = orderService.createOrder(request);

        assertNotNull(response);
        assertEquals(100L, response.getId());
        assertEquals(OrderStatus.PENDING, response.getStatus());
        assertEquals(
                new BigDecimal("251.00"),
                response.getTotalAmount()
        );

        assertEquals(8, product.getStock());

        ArgumentCaptor<Payment> paymentCaptor =
                ArgumentCaptor.forClass(Payment.class);

        verify(paymentRepository).save(paymentCaptor.capture());

        Payment savedPayment = paymentCaptor.getValue();

        assertEquals(PaymentMethod.COD, savedPayment.getMethod());
        assertEquals(PaymentStatus.PENDING, savedPayment.getStatus());
        assertEquals(
                new BigDecimal("251.00"),
                savedPayment.getAmount()
        );
        assertEquals(100L, savedPayment.getOrder().getId());
        assertNull(savedPayment.getTransactionId());
    }

    @Test
    void cardPaymentCheckoutIsRejected() {

        OrderRequestDto request = new OrderRequestDto();
        request.setPaymentMethod(PaymentMethod.CARD);

        OrderItemRequestDto item = new OrderItemRequestDto();
        item.setProductId(10L);
        item.setQuantity(1);

        request.setItems(java.util.List.of(item));

        assertThrows(
                com.shivamsikarwar.novacart.exception.InvalidPaymentException.class,
                () -> orderService.createOrder(request)
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(addressRepository);
        verifyNoInteractions(productRepository);
        verifyNoInteractions(orderRepository);
        verifyNoInteractions(paymentRepository);
    }

    @Test
    void upiPaymentCheckoutIsRejected() {

        OrderRequestDto request = new OrderRequestDto();
        request.setPaymentMethod(PaymentMethod.UPI);

        OrderItemRequestDto item = new OrderItemRequestDto();
        item.setProductId(10L);
        item.setQuantity(1);

        request.setItems(java.util.List.of(item));

        assertThrows(
                com.shivamsikarwar.novacart.exception.InvalidPaymentException.class,
                () -> orderService.createOrder(request)
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(addressRepository);
        verifyNoInteractions(productRepository);
        verifyNoInteractions(orderRepository);
        verifyNoInteractions(paymentRepository);
    }
}
