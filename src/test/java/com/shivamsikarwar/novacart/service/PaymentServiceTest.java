package com.shivamsikarwar.novacart.service;

import com.shivamsikarwar.novacart.dto.PaymentResponseDto;
import com.shivamsikarwar.novacart.entity.*;
import com.shivamsikarwar.novacart.exception.ResourceNotFoundException;
import com.shivamsikarwar.novacart.repository.OrderRepository;
import com.shivamsikarwar.novacart.repository.PaymentRepository;
import com.shivamsikarwar.novacart.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private PaymentService paymentService;

    @BeforeEach
    void setUpSecurityContext() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        "user1",
                        null,
                        List.of()
                )
        );
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void userCanRetrieveOwnPayment() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        Order order = new Order();
        order.setId(100L);
        order.setUser(user);

        Payment payment = new Payment();
        payment.setId(1L);
        payment.setOrder(order);
        payment.setAmount(new BigDecimal("500.00"));
        payment.setMethod(PaymentMethod.COD);
        payment.setStatus(PaymentStatus.PENDING);

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(orderRepository.findByIdAndUserId(100L, 1L))
                .thenReturn(Optional.of(order));

        when(paymentRepository.findByOrder_Id(100L))
                .thenReturn(Optional.of(payment));

        PaymentResponseDto response =
                paymentService.getPayment(100L);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals(100L, response.getOrderId());
        assertEquals(
                new BigDecimal("500.00"),
                response.getAmount()
        );
        assertEquals(PaymentMethod.COD, response.getMethod());
        assertEquals(PaymentStatus.PENDING, response.getStatus());
        assertNull(response.getTransactionId());

        verify(orderRepository).findByIdAndUserId(100L, 1L);
        verify(paymentRepository).findByOrder_Id(100L);
    }

    @Test
    void userCannotRetrieveAnotherUsersPayment() {

        User user = new User();
        user.setId(1L);
        user.setUsername("user1");

        when(userRepository.findByUsername("user1"))
                .thenReturn(Optional.of(user));

        when(orderRepository.findByIdAndUserId(100L, 1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> paymentService.getPayment(100L)
        );

        verify(paymentRepository, never())
                .findByOrder_Id(anyLong());
    }

    @Test
    void paymentNotFoundForOwnOrder() {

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

        when(paymentRepository.findByOrder_Id(100L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> paymentService.getPayment(100L)
        );

        verify(paymentRepository).findByOrder_Id(100L);
    }
}