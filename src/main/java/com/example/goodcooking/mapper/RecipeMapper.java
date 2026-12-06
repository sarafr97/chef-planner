package com.example.goodcooking.mapper;

import com.example.goodcooking.dtos.request.recipe.RecipeRequest;
import com.example.goodcooking.dtos.response.recipe.RecipeDetailResponse;
import com.example.goodcooking.dtos.response.recipe.RecipeSummaryResponse;
import com.example.goodcooking.model.Recipe;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(
        componentModel = "spring",
        uses = { CategoryMapper.class, UserMapper.class, IngredientMapper.class }
)
public interface RecipeMapper {
    // Ficha completa: conecta la lista de ingredientes y calcula si tiene foto
    @Mapping(target = "ingredients", source = "recipeIngredients")
    @Mapping(target = "hasImage", expression = "java(recipe.getImageContentType() != null)")
    public RecipeDetailResponse toRecipeDetailResponse (Recipe recipe);

    // Resumen: saca el nombre del autor y calcula si tiene foto
    @Mapping(target = "authorName", source = "author.name")
    @Mapping(target = "hasImage", expression = "java(recipe.getImageContentType() != null)")
    public RecipeSummaryResponse toRecipeSummaryResponse (Recipe recipe);

    // Mapea la lista de recetas completas a la lista de tarjetas resumidas
    public List<RecipeSummaryResponse> toRecipeSummaryResponseList (List<Recipe> recipeList);

    // Convierte el formulario a entidad básica (los campos sin coincidencia quedan en null)
    public Recipe toRecipeEntity (RecipeRequest recipeRequest);
}
