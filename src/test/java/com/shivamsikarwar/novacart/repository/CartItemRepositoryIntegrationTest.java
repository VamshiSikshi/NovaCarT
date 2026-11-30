package com.shivamsikarwar.novacart.repository;

import com.shivamsikarwar.novacart.entity.Cart;
import com.shivamsikarwar.novacart.entity.CartItem;
import com.shivamsikarwar.novacart.entity.Category;
import com.shivamsikarwar.novacart.entity.Product;
import com.shivamsikarwar.novacart.entity.Role;
import com.shivamsikarwar.novacart.entity.User;
import com.shivamsikarwar.novacart.support.DatabaseCleanup;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class CartItemRepositoryIntegrationTest {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DatabaseCleanup databaseCleanup;

    private User testUser;
    private Cart testCart;
    private Category testCategory;
    private Product testProduct;

    @BeforeEach
    void setUp() {
        databaseCleanup.clean();

        testUser = createUser("cartitemuser", "cartitem@example.com");
        testCart = createCart(testUser);
        testCategory = createCategory("Test Category");
        testProduct = createProduct(
                "Test Product",
                new BigDecimal("100.00"),
                10
        );
    }

    private User createUser(
            String username,
            String email) {

        String suffix = UUID.randomUUID().toString().substring(0, 8);
        User user = new User();

        user.setUsername(username + "_" + suffix);
        user.setEmail(email.replace("@", "_" + suffix + "@"));
        user.setPassword("password123");
        user.setRole(Role.USER);

        return userRepository.save(user);
    }

    private Cart createCart(User user) {

        Cart cart = new Cart();

        cart.setUser(user);

        return cartRepository.save(cart);
    }

    private Category createCategory(String name) {

        Category category = new Category();

        category.setName(name);
        category.setDescription(name + " products");

        return categoryRepository.save(category);
    }

    private Product createProduct(
            String name,
            BigDecimal price,
            Integer stock) {

        Product product = new Product();

        product.setName(name);
        product.setPrice(price);
        product.setStock(stock);
        product.setCategory(testCategory);

        return productRepository.save(product);
    }

    private CartItem createCartItem(
            Cart cart,
            Product product,
            Integer quantity) {

        CartItem item = new CartItem();

        item.setCart(cart);
        item.setProduct(product);
        item.setQuantity(quantity);

        return cartItemRepository.save(item);
    }

    private List<CartItem> itemsForCart(Long cartId) {
        return cartItemRepository.findAll().stream()
                .filter(item -> item.getCart().getId().equals(cartId))
                .toList();
    }

    @Test
    void findByCartIdAndProductIdReturnsMatchingCartItem() {

        CartItem saved = createCartItem(testCart, testProduct, 2);

        Optional<CartItem> found =
                cartItemRepository.findByCartIdAndProductId(
                        testCart.getId(),
                        testProduct.getId()
                );

        assertTrue(found.isPresent());
        assertEquals(saved.getId(), found.get().getId());
        assertEquals(2, found.get().getQuantity());
    }

    @Test
    void findByCartIdAndProductIdReturnsEmptyWhenNotFound() {

        Optional<CartItem> found =
                cartItemRepository.findByCartIdAndProductId(
                        testCart.getId(),
                        999999L
                );

        assertFalse(found.isPresent());
    }

    @Test
    void findByCartIdAndProductIdDoesNotReturnItemFromAnotherCart() {

        User anotherUser = createUser("anotheruser", "another@example.com");
        Cart anotherCart = createCart(anotherUser);
        createCartItem(anotherCart, testProduct, 3);

        Optional<CartItem> found =
                cartItemRepository.findByCartIdAndProductId(
                        testCart.getId(),
                        testProduct.getId()
                );

        assertFalse(found.isPresent());
    }

    @Test
    void findByCartIdReturnsAllItemsInCart() {

        Product secondProduct = createProduct(
                "Second Product",
                new BigDecimal("200.00"),
                5
        );

        createCartItem(testCart, testProduct, 1);
        createCartItem(testCart, secondProduct, 2);

        List<CartItem> items = itemsForCart(testCart.getId());

        assertEquals(2, items.size());
    }

    @Test
    void findByCartIdReturnsEmptyListWhenCartHasNoItems() {

        List<CartItem> items = itemsForCart(testCart.getId());

        assertTrue(items.isEmpty());
    }

    @Test
    void deleteAllByCartIdRemovesOnlyItemsForGivenCart() {

        Product secondProduct = createProduct(
                "Second Product",
                new BigDecimal("200.00"),
                5
        );

        createCartItem(testCart, testProduct, 1);
        createCartItem(testCart, secondProduct, 2);

        cartItemRepository.deleteAllByCartId(testCart.getId());

        List<CartItem> remaining = itemsForCart(testCart.getId());
        assertTrue(remaining.isEmpty());
    }

    @Test
    void deleteAllByCartIdDoesNotDeleteItemsFromAnotherCart() {

        User anotherUser = createUser("anotheruser", "another@example.com");
        Cart anotherCart = createCart(anotherUser);
        CartItem anotherItem = createCartItem(anotherCart, testProduct, 4);

        createCartItem(testCart, testProduct, 1);

        cartItemRepository.deleteAllByCartId(testCart.getId());

        assertTrue(itemsForCart(testCart.getId()).isEmpty());
        assertTrue(cartItemRepository.findById(anotherItem.getId()).isPresent());
    }

    @Test
    void deleteCartItemRemovesItem() {

        CartItem saved = createCartItem(testCart, testProduct, 2);

        cartItemRepository.delete(saved);

        assertFalse(cartItemRepository.findById(saved.getId()).isPresent());
    }
}