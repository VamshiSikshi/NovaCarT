package com.shivamsikarwar.novacart.repository;

import com.shivamsikarwar.novacart.entity.Category;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class CategoryRepositoryTest {

    @Autowired
    private CategoryRepository categoryRepository;

    private Category electronics;
    private Category mobiles;
    private Category smartphones;

    @BeforeEach
    void setUp() {
        smartphones = createCategory(
                "Smartphones",
                "smartphones",
                true,
                0,
                null
        );

        mobiles = createCategory(
                "Mobiles",
                "mobiles",
                true,
                0,
                null
        );

        electronics = createCategory(
                "Electronics",
                "electronics",
                true,
                0,
                null
        );

        categoryRepository.saveAll(List.of(electronics, mobiles, smartphones));
    }

    @Test
    void shouldFindCategoryBySlug() {
        Optional<Category> result =
                categoryRepository.findBySlug("electronics");

        assertThat(result).isPresent();
        assertThat(result.get().getName()).isEqualTo("Electronics");
    }

    @Test
    void shouldFindCategoryByNameIgnoringCase() {
        Optional<Category> result =
                categoryRepository.findByNameIgnoreCase("ELECTRONICS");

        assertThat(result).isPresent();
        assertThat(result.get().getSlug()).isEqualTo("electronics");
    }

    @Test
    void shouldCheckCategoryNameIgnoringCase() {
        assertThat(
                categoryRepository.existsByNameIgnoreCase("electronics")
        ).isTrue();

        assertThat(
                categoryRepository.existsByNameIgnoreCase("laptops")
        ).isFalse();
    }

    @Test
    void shouldCheckCategorySlug() {
        assertThat(
                categoryRepository.existsBySlug("electronics")
        ).isTrue();

        assertThat(
                categoryRepository.existsBySlug("laptops")
        ).isFalse();
    }

    @Test
    void shouldFindRootCategories() {
        List<Category> result =
                categoryRepository.findAllByParentIsNull();

        assertThat(result)
                .hasSize(3)
                .extracting(Category::getName)
                .containsExactlyInAnyOrder(
                        "Electronics",
                        "Mobiles",
                        "Smartphones"
                );
    }

    @Test
    void shouldFindCategoriesByParent() {
        mobiles.setParent(electronics);
        categoryRepository.save(mobiles);

        List<Category> result =
                categoryRepository.findAllByParentId(electronics.getId());

        assertThat(result)
                .hasSize(1)
                .first()
                .extracting(Category::getName)
                .isEqualTo("Mobiles");
    }

    @Test
    void shouldFindActiveChildrenByParent() {
        mobiles.setParent(electronics);
        mobiles.setActive(true);
        categoryRepository.save(mobiles);

        smartphones.setParent(electronics);
        smartphones.setActive(false);
        categoryRepository.save(smartphones);

        List<Category> result =
                categoryRepository.findAllByParentIdAndIsActiveTrue(
                        electronics.getId()
                );

        assertThat(result)
                .hasSize(1)
                .first()
                .extracting(Category::getName)
                .isEqualTo("Mobiles");
    }

    @Test
    void shouldFindAllActiveCategories() {
        smartphones.setActive(false);
        categoryRepository.save(smartphones);

        List<Category> result =
                categoryRepository.findAllByIsActiveTrue();

        assertThat(result)
                .hasSize(2)
                .allMatch(Category::isActive);
    }

    @Test
    void shouldCheckWhetherCategoryHasChildren() {
        mobiles.setParent(electronics);
        categoryRepository.save(mobiles);

        assertThat(
                categoryRepository.existsByParentId(electronics.getId())
        ).isTrue();

        assertThat(
                categoryRepository.existsByParentId(smartphones.getId())
        ).isFalse();
    }

    private Category createCategory(
            String name,
            String slug,
            boolean active,
            int displayOrder,
            Category parent
    ) {
        Category category = new Category();
        category.setName(name);
        category.setSlug(slug);
        category.setActive(active);
        category.setDisplayOrder(displayOrder);
        category.setParent(parent);
        return category;
    }
}