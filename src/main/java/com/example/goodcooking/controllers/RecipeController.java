package com.example.goodcooking.controllers;

import com.example.goodcooking.dtos.request.recipe.RecipeRequest;
import com.example.goodcooking.dtos.response.recipe.RecipeDetailResponse;
import com.example.goodcooking.dtos.response.recipe.RecipeSummaryResponse;
import com.example.goodcooking.model.Recipe;
import com.example.goodcooking.services.RecipeService;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Encoding;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/recipes")
public class RecipeController {

    private final RecipeService recipeService;

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public Page<RecipeSummaryResponse> getAllRecipes(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return recipeService.getAllRecipes(categoryId, q, page, size);
    }

    @GetMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public RecipeDetailResponse getRecipeById(@PathVariable Long id) {
        return recipeService.getRecipeById(id);
    }

    //Aquí se devuelve un array de bytes en vez de un JSON
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> getRecipeImage(@PathVariable Long id) {
        Recipe recipe = recipeService.getRecipeImage(id);
        return ResponseEntity.status(HttpStatus.OK)
                .contentType(MediaType.parseMediaType(recipe.getImageContentType()))
                .body(recipe.getImageData());
    }

    @GetMapping("/mine")
    @ResponseStatus(HttpStatus.OK)
    public List<RecipeSummaryResponse> getMyRecipes() {
        return recipeService.getMyRecipes();
    }

    //multipart/form-data divide la petición del formulario en partes ("recipe" y "image")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(
                    mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                    encoding = @Encoding(name = "recipe", contentType = MediaType.APPLICATION_JSON_VALUE)
            )
    )
    public RecipeDetailResponse createRecipe(
            @Valid @RequestPart("recipe") RecipeRequest recipeRequest,
            @RequestPart(value = "image", required = false) MultipartFile image) {
        return recipeService.createRecipe(recipeRequest, image);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.OK)
    @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(
                    mediaType = MediaType.MULTIPART_FORM_DATA_VALUE,
                    encoding = @Encoding(name = "recipe", contentType = MediaType.APPLICATION_JSON_VALUE)
            )
    )
    public RecipeDetailResponse updateRecipe(
            @PathVariable Long id,
            @Valid @RequestPart("recipe") RecipeRequest recipeRequest,
            @RequestPart(value = "image", required = false) MultipartFile image) {
        return recipeService.updateRecipe(id, recipeRequest, image);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRecipe(@PathVariable Long id) {
        recipeService.deleteRecipe(id);
    }
}
