package com.shivamsikarwar.novacart.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategoryResponseDto {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private boolean isActive;
    private Integer displayOrder;
    private Long parentId;
    private String parentName;
}