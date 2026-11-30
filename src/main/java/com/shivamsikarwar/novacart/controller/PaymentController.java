package com.shivamsikarwar.novacart.controller;

import com.shivamsikarwar.novacart.dto.PaymentResponseDto;
import com.shivamsikarwar.novacart.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders/{orderId}/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping
    public ResponseEntity<PaymentResponseDto> getPayment(
            @PathVariable Long orderId) {

        PaymentResponseDto response =
                paymentService.getPayment(orderId);

        return ResponseEntity.ok(response);
    }
}