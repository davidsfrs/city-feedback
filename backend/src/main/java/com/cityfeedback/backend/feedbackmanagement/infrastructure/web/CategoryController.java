package com.cityfeedback.backend.feedbackmanagement.infrastructure.web;

import com.cityfeedback.backend.feedbackmanagement.application.CategoryService;
import com.cityfeedback.backend.feedbackmanagement.application.dto.CategoryResponse;
import com.cityfeedback.backend.feedbackmanagement.application.dto.CreateCategoryRequest;
import com.cityfeedback.backend.feedbackmanagement.application.dto.UpdateCategoryRequest;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategory;

import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import jakarta.validation.Valid;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@Tag(
        name = "Feedback Categories",
        description = "Create, retrieve, and update feedback categories"
)
@SecurityRequirement(name = "bearerAuth")
@RestController
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping("/api/categories")
    @PreAuthorize("hasAnyRole('CITIZEN', 'STAFF', 'ADMIN')")
    @Operation(
            summary = "Get active categories",
            description = "Returns all active feedback categories for authenticated users."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Categories successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "Authentication required")
    })
    public List<CategoryResponse> getActiveCategories() {
        return categoryService.getActiveCategories()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @GetMapping("/api/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Get all categories",
            description = "Returns all feedback categories, including inactive categories. "
                    + "Only administrators are authorized to access this endpoint."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Categories successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Access denied. Administrator role required.")
    })
    public ResponseEntity<List<CategoryResponse>> getAllCategoriesForAdmin() {
        List<CategoryResponse> categories = categoryService.getAllCategories()
                .stream()
                .map(CategoryResponse::from)
                .toList();

        return ResponseEntity.ok(categories);
    }

    @PostMapping("/api/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Create a category",
            description = "Creates a new feedback category. Only administrators can perform this operation."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Category successfully created"),
            @ApiResponse(responseCode = "400", description = "Invalid request data"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrator permissions required")
    })
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CreateCategoryRequest request
    ) {
        FeedbackCategory category = categoryService.createCategory(
                request.name(),
                request.description()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(CategoryResponse.from(category));
    }

    @PatchMapping("/api/admin/categories/{categoryId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(
            summary = "Update a category",
            description = "Updates the name, description, and activation status of a category. Only administrators can perform this operation."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Category successfully updated"),
            @ApiResponse(responseCode = "400", description = "Invalid request data"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrator permissions required"),
            @ApiResponse(responseCode = "404", description = "Category not found")
    })
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable UUID categoryId,
            @Valid @RequestBody UpdateCategoryRequest request
    ) {
        FeedbackCategory category = categoryService.updateCategory(
                categoryId,
                request.name(),
                request.description(),
                request.active()
        );

        return ResponseEntity.ok(CategoryResponse.from(category));
    }
}