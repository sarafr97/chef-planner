package com.example.goodcooking.services;

import com.example.goodcooking.dtos.request.recipe.RecipeIngredientRequest;
import com.example.goodcooking.dtos.request.recipe.RecipeRequest;
import com.example.goodcooking.dtos.response.recipe.RecipeDetailResponse;
import com.example.goodcooking.dtos.response.recipe.RecipeSummaryResponse;
import com.example.goodcooking.exceptions.ResourceNotFoundException;
import com.example.goodcooking.mapper.RecipeMapper;
import com.example.goodcooking.model.*;
import com.example.goodcooking.model.enums.Role;
import com.example.goodcooking.repository.CategoryRepository;
import com.example.goodcooking.repository.IngredientRepository;
import com.example.goodcooking.repository.MealPlanRecipeRepository;
import com.example.goodcooking.repository.RecipeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RecipeService {

    private final RecipeRepository recipeRepository;
    private final CategoryRepository categoryRepository;
    private final IngredientRepository ingredientRepository;
    private final MealPlanRecipeRepository mealPlanRecipeRepository;
    private final UserService userService;
    private final RecipeMapper recipeMapper;

    //GET /api/recipes (catálogo de todas las recetas)
    public Page<RecipeSummaryResponse> getAllRecipes(Long categoryId, String q, int page, int size) {
        if (page < 0 || size <= 0) {
            throw new IllegalArgumentException("Los parámetros de paginación no son válidos");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        String search = (q != null && !q.isBlank()) ? q.trim() : null;

        return recipeRepository.searchRecipes(categoryId, search, pageable)
                .map(recipeMapper::toRecipeSummaryResponse);
    }

    //GET /api/recipes/{id} (devuelve la receta completa)
    public RecipeDetailResponse getRecipeById(Long id) {
        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta", id));
        return recipeMapper.toRecipeDetailResponse(recipe);
    }

    //GET api/recipes/{id}/image (devuelve la imagen para usarla en <img src>
    public Recipe getRecipeImage(Long id) {
        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta", id));

        if (recipe.getImageData() == null || recipe.getImageData().length == 0) {
            throw new ResourceNotFoundException("La receta no tiene imagen asociada");
        }
        return recipe;
    }

    //GET /api/recipes/mine (lista de las recetas del usuario del token)
    public List<RecipeSummaryResponse> getMyRecipes() {
        User currentUser = userService.getAuthenticatedUser();
        List<Recipe> myRecipes = recipeRepository.findByAuthorIdOrderByCreatedAtDesc(currentUser.getId());
        return recipeMapper.toRecipeSummaryResponseList(myRecipes);
    }

    //POST /api/recipes (crea una receta)
    private static final long MAX_IMAGE_SIZE = 1024 * 1024; // 1 MB
    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    public RecipeDetailResponse createRecipe(RecipeRequest request, MultipartFile image) {
        validateUniqueIngredients(request.ingredients());

        User currentUser = userService.getAuthenticatedUser();
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría", request.categoryId()));

        Recipe recipe = new Recipe();
        recipe.setTitle(request.title().trim());
        recipe.setDescription(request.description() != null ? request.description().trim() : null);
        recipe.setSteps(request.steps().trim());
        recipe.setPreparationTime(request.preparationTime());
        recipe.setServings(request.servings());
        recipe.setDifficulty(request.difficulty());
        recipe.setCategory(category);
        recipe.setAuthor(currentUser);

        if (image != null && !image.isEmpty()) {
            applyImage(recipe, image);
        }

        attachIngredients(recipe, request.ingredients());

        Recipe savedRecipe = recipeRepository.save(recipe);
        return recipeMapper.toRecipeDetailResponse(savedRecipe);
    }

    //PUT /api/recipes/{id} (editar una receta)
    public RecipeDetailResponse updateRecipe(Long id, RecipeRequest recipeRequest, MultipartFile image) {
        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta", id));

        checkAuthorOrAdmin(recipe);
        validateUniqueIngredients(recipeRequest.ingredients());

        Category category = categoryRepository.findById(recipeRequest.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría", recipeRequest.categoryId()));

        recipe.setTitle(recipeRequest.title().trim());
        recipe.setDescription(recipeRequest.description() != null ? recipeRequest.description().trim() : null);
        recipe.setSteps(recipeRequest.steps().trim());
        recipe.setPreparationTime(recipeRequest.preparationTime());
        recipe.setServings(recipeRequest.servings());
        recipe.setDifficulty(recipeRequest.difficulty());
        recipe.setCategory(category);

        // Gestión de la imagen
        if (image != null && !image.isEmpty()) {
            applyImage(recipe, image);
        } else if (recipeRequest.removeImage()) {
            recipe.setImageData(null);
            recipe.setImageContentType(null);
        }

        // Reemplazar los ingredientes anteriores por los nuevos
        recipe.getRecipeIngredients().clear();
        attachIngredients(recipe, recipeRequest.ingredients());

        Recipe updatedRecipe = recipeRepository.save(recipe);
        return recipeMapper.toRecipeDetailResponse(updatedRecipe);
    }

    //DELETE api/recipes/{id} (borra una receta)
    public void deleteRecipe(Long id) {
        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Receta", id));

        checkAuthorOrAdmin(recipe);

        // Elimina sus apariciones en planificadores semanales antes de borrar la receta
        mealPlanRecipeRepository.deleteByRecipeId(id);
        recipeRepository.delete(recipe);
    }

    // --- Métodos auxiliares para createRecipe y updateRecipe ---

    //Para evitar ingredientes repetidos
    private void validateUniqueIngredients(List<RecipeIngredientRequest> ingredients) {
        Set<Long> seenIds = new HashSet<>();
        for (RecipeIngredientRequest item : ingredients) {
            if (!seenIds.add(item.ingredientId())) {
                throw new IllegalArgumentException("No se puede repetir el mismo ingrediente en la receta (id: " + item.ingredientId() + ")");
            }
        }
    }

    //Valida y guarda la foto en binario
    private void applyImage(Recipe recipe, MultipartFile image) {
        if (image.getSize() > MAX_IMAGE_SIZE) {
            throw new IllegalArgumentException("La imagen no puede superar 1 MB");
        }
        String contentType = image.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Formato de imagen no válido. Solo se permiten JPEG, PNG o WEBP");
        }
        try {
            recipe.setImageData(image.getBytes());
            recipe.setImageContentType(contentType);
        } catch (IOException e) {
            throw new IllegalArgumentException("Error al procesar el archivo de imagen");
        }
    }

    //Convierte cada línea del JSON ({ ingredientId, quantity, unit }) en una entidad real RecipeIngredient enlazada tanto a la receta como al ingrediente del catálogo
    private void attachIngredients(Recipe recipe, List<RecipeIngredientRequest> ingredientRequests) {
        for (RecipeIngredientRequest itemReq : ingredientRequests) {
            Ingredient ingredient = ingredientRepository.findById(itemReq.ingredientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", itemReq.ingredientId()));

            RecipeIngredient ri = new RecipeIngredient();
            ri.setRecipe(recipe);
            ri.setIngredient(ingredient);
            ri.setQuantity(itemReq.quantity());
            ri.setUnit(itemReq.unit());

            recipe.getRecipeIngredients().add(ri);
        }
    }

    // --- Método auxiliar de permisos ---
    //La persona que edita o elimina una receta tiene que ser el autor o un admin
    private void checkAuthorOrAdmin(Recipe recipe) {
        User currentUser = userService.getAuthenticatedUser();
        boolean isAuthor = recipe.getAuthor().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;

        if (!isAuthor && !isAdmin) {
            throw new AccessDeniedException("No tienes permiso para modificar o eliminar esta receta");
        }
    }
}
