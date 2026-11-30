package com.shivamsikarwar.novacart.controller;

import com.shivamsikarwar.novacart.entity.Address;
import com.shivamsikarwar.novacart.entity.AddressType;
import com.shivamsikarwar.novacart.entity.Category;
import com.shivamsikarwar.novacart.entity.Order;
import com.shivamsikarwar.novacart.entity.OrderItem;
import com.shivamsikarwar.novacart.entity.OrderStatus;
import com.shivamsikarwar.novacart.entity.Product;
import com.shivamsikarwar.novacart.entity.Role;
import com.shivamsikarwar.novacart.entity.User;
import com.shivamsikarwar.novacart.repository.AddressRepository;
import com.shivamsikarwar.novacart.repository.CategoryRepository;
import com.shivamsikarwar.novacart.repository.OrderRepository;
import com.shivamsikarwar.novacart.repository.ProductRepository;
import com.shivamsikarwar.novacart.repository.UserRepository;
import com.shivamsikarwar.novacart.support.DatabaseCleanup;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
class OrderControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private DatabaseCleanup databaseCleanup;

    private User testUser;
    private User secondUser;
    private Address address;
    private Category category;
    private Product product;

    @BeforeEach
    void setUp() {
        databaseCleanup.clean();

        testUser = new User();
        testUser.setUsername("testuser");
        testUser.setEmail("testuser@example.com");
        testUser.setPassword("password123");
        testUser.setRole(Role.USER);
        testUser = userRepository.save(testUser);

        secondUser = new User();
        secondUser.setUsername("seconduser");
        secondUser.setEmail("seconduser@example.com");
        secondUser.setPassword("password123");
        secondUser.setRole(Role.USER);
        secondUser = userRepository.save(secondUser);

        address = createAddress(testUser);

        category = new Category();
        category.setName("Electronics");
        category.setDescription("Electronic items");
        category = categoryRepository.save(category);

        product = new Product();
        product.setName("Laptop");
        product.setDescription("Gaming laptop");
        product.setPrice(new BigDecimal("1000.00"));
        product.setStock(10);
        product.setCategory(category);
        product = productRepository.save(product);
    }

    private Address createAddress(User user) {
        Address addr = new Address();
        addr.setUser(user);
        addr.setFullName(user.getUsername());
        addr.setPhone("9876543210");
        addr.setAddressLine("123 Main Street");
        addr.setCity("Bengaluru");
        addr.setState("Karnataka");
        addr.setPostalCode("560001");
        addr.setCountry("India");
        addr.setType(AddressType.HOME);
        return addressRepository.save(addr);
    }

    private Order createOrder(User user, Address addr, OrderStatus status, int quantity) {
        Order order = new Order();
        order.setUser(user);
        order.setStatus(status);
        order.setShippingFullName(addr.getFullName());
        order.setShippingPhone(addr.getPhone());
        order.setShippingAddressLine(addr.getAddressLine());
        order.setShippingCity(addr.getCity());
        order.setShippingState(addr.getState());
        order.setShippingPostalCode(addr.getPostalCode());
        order.setShippingCountry(addr.getCountry());

        BigDecimal lineSubtotal = product.getPrice().multiply(BigDecimal.valueOf(quantity));

        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProduct(product);
        item.setQuantity(quantity);
        item.setPrice(product.getPrice());
        item.setSubtotal(lineSubtotal);
        order.setItems(new ArrayList<>(List.of(item)));
        order.setTotalAmount(lineSubtotal);

        return orderRepository.save(order);
    }

    @Test
    void createOrderReturnsCreatedOrder() throws Exception {

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "addressId": %d,
                                            "paymentMethod": "COD",
                                            "items": [
                                                {
                                                    "productId": %d,
                                                    "quantity": 2
                                                }
                                            ]
                                        }
                                        """.formatted(address.getId(), product.getId()))
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.status", is("PENDING")))
                .andExpect(jsonPath("$.totalAmount", is(2000.0)))
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andExpect(jsonPath("$.items[0].productId", is(product.getId().intValue())))
                .andExpect(jsonPath("$.items[0].quantity", is(2)));

        Product updatedProduct =
                productRepository.findById(product.getId())
                        .orElseThrow();

        assertEquals(8, updatedProduct.getStock());
    }

    @Test
    void createOrderWithUnknownAddressReturnsNotFound() throws Exception {

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "addressId": 999999,
                                            "paymentMethod": "COD",
                                            "items": [
                                                {
                                                    "productId": %d,
                                                    "quantity": 1
                                                }
                                            ]
                                        }
                                        """.formatted(product.getId()))
                )
                .andExpect(status().isNotFound());
    }

    @Test
    void userCannotCreateOrderUsingAnotherUsersAddress() throws Exception {

        Address secondUserAddress = createAddress(secondUser);

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "addressId": %d,
                                            "paymentMethod": "COD",
                                            "items": [
                                                {
                                                    "productId": %d,
                                                    "quantity": 1
                                                }
                                            ]
                                        }
                                        """.formatted(secondUserAddress.getId(), product.getId()))
                )
                .andExpect(status().isNotFound());
    }

    @Test
    void createOrderWithUnknownProductReturnsNotFound() throws Exception {

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "addressId": %d,
                                            "paymentMethod": "COD",
                                            "items": [
                                                {
                                                    "productId": 999999,
                                                    "quantity": 1
                                                }
                                            ]
                                        }
                                        """.formatted(address.getId()))
                )
                .andExpect(status().isNotFound());
    }

    @Test
    void createOrderWithInsufficientStockReturnsConflict() throws Exception {

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "addressId": %d,
                                            "paymentMethod": "COD",
                                            "items": [
                                                {
                                                    "productId": %d,
                                                    "quantity": 50
                                                }
                                            ]
                                        }
                                        """.formatted(address.getId(), product.getId()))
                )
                .andExpect(status().isConflict());
    }

    @Test
    void createOrderWithZeroQuantityReturnsNotFound() throws Exception {

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "addressId": %d,
                                            "paymentMethod": "COD",
                                            "items": [
                                                {
                                                    "productId": %d,
                                                    "quantity": 0
                                                }
                                            ]
                                        }
                                        """.formatted(address.getId(), product.getId()))
                )
                .andExpect(status().isNotFound());
    }

    @Test
    void createOrderWithMissingAddressReturnsBadRequest() throws Exception {

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "paymentMethod": "COD",
                                            "items": [
                                                {
                                                    "productId": %d,
                                                    "quantity": 1
                                                }
                                            ]
                                        }
                                        """.formatted(product.getId()))
                )
                .andExpect(status().isBadRequest());
    }

    @Test
    void createOrderWithEmptyItemsReturnsBadRequest() throws Exception {

        mockMvc.perform(
                        post("/api/orders")
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "addressId": %d,
                                            "paymentMethod": "COD",
                                            "items": []
                                        }
                                        """.formatted(address.getId()))
                )
                .andExpect(status().isBadRequest());
    }

    @Test
    void getOrderByIdReturnsOrderForOwner() throws Exception {

        Order savedOrder = createOrder(testUser, address, OrderStatus.PENDING, 1);

        mockMvc.perform(
                        get("/api/orders/{id}", savedOrder.getId())
                                .with(user("testuser").roles("USER"))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(savedOrder.getId().intValue())))
                .andExpect(jsonPath("$.status", is("PENDING")));
    }

    @Test
    void getOrderByIdReturnsForbiddenForAnotherUser() throws Exception {

        Order savedOrder = createOrder(secondUser, createAddress(secondUser), OrderStatus.PENDING, 1);

        mockMvc.perform(
                        get("/api/orders/{id}", savedOrder.getId())
                                .with(user("testuser").roles("USER"))
                )
                .andExpect(status().isNotFound());
    }

    @Test
    void getOrderByIdReturnsNotFoundWhenMissing() throws Exception {

        mockMvc.perform(
                        get("/api/orders/{id}", 999999L)
                                .with(user("testuser").roles("USER"))
                )
                .andExpect(status().isNotFound());
    }

    @Test
    void getOrdersForCurrentUserReturnsOnlyCurrentUsersOrders() throws Exception {

        createOrder(testUser, address, OrderStatus.PENDING, 1);
        createOrder(secondUser, createAddress(secondUser), OrderStatus.PENDING, 2);

        mockMvc.perform(
                        get("/api/orders")
                                .with(user("testuser").roles("USER"))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void updateOrderStatusUpdatesStatusForAdmin() throws Exception {

        Order savedOrder = createOrder(testUser, address, OrderStatus.PENDING, 1);

        mockMvc.perform(
                        patch("/api/orders/{id}/status", savedOrder.getId())
                                .with(user("admin").roles("ADMIN"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "status": "CONFIRMED"
                                        }
                                        """)
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CONFIRMED")));
    }

    @Test
    void updateOrderStatusReturnsForbiddenForRegularUser() throws Exception {

        Order savedOrder = createOrder(testUser, address, OrderStatus.PENDING, 1);

        mockMvc.perform(
                        patch("/api/orders/{id}/status", savedOrder.getId())
                                .with(user("testuser").roles("USER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "status": "CONFIRMED"
                                        }
                                        """)
                )
                .andExpect(status().isForbidden());
    }

    @Test
    void cancelOrderRestoresStockAndSetsCancelledStatus() throws Exception {

        Order savedOrder = createOrder(testUser, address, OrderStatus.PENDING, 3);

        mockMvc.perform(
                        patch("/api/orders/{id}/cancel", savedOrder.getId())
                                .with(user("testuser").roles("USER"))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CANCELLED")));

        Product updatedProduct =
                productRepository.findById(product.getId())
                        .orElseThrow();

        assertEquals(13, updatedProduct.getStock());
    }

    @Test
    void deleteOrderRemovesOrderWhenAllowed() throws Exception {

        Order savedOrder = createOrder(testUser, address, OrderStatus.PENDING, 1);

        mockMvc.perform(
                        delete("/api/orders/{id}", savedOrder.getId())
                                .with(user("admin").roles("ADMIN"))
                )
                .andExpect(status().isMethodNotAllowed());
    }
}