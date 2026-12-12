package com.example.goodcooking.services;

import com.example.goodcooking.dtos.request.mealPlan.EntryRequest;
import com.example.goodcooking.dtos.response.mealPlan.EntryResponse;
import com.example.goodcooking.dtos.response.mealPlan.MealPlanResponse;
import com.example.goodcooking.dtos.response.mealPlan.ShopListResponse;
import com.example.goodcooking.exceptions.ResourceNotFoundException;
import com.example.goodcooking.model.MealPlan;
import com.example.goodcooking.model.MealPlanRecipe;
import com.example.goodcooking.model.Recipe;
import com.example.goodcooking.model.User;
import com.example.goodcooking.repository.MealPlanRecipeRepository;
import com.example.goodcooking.repository.MealPlanRepository;
import com.example.goodcooking.repository.RecipeRepository;
import com.example.goodcooking.repository.ShoppingListItemProjection;
import lombok.RequiredArgsConstructor;
import com.example.goodcooking.exceptions.BusinessException;
import com.example.goodcooking.exceptions.ForbiddenException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MealPlanService {
    private final MealPlanRepository mealPlanRepository;
    private final MealPlanRecipeRepository mealPlanRecipeRepository;
    private final RecipeRepository recipeRepository;
    private final UserService userService;

    //GET /api/meal-plans?weekStart=yyyy-MM-dd (devuelve planificación semanal, si no existe la crea vacía)
    @Transactional
    public MealPlanResponse getOrCreateMealPlan(LocalDate requestedDate) {
        if (requestedDate == null) {
            throw new BusinessException("La fecha de inicio de semana (weekStart) es obligatoria");
        }

        // Normaliza cualquier día de la semana al lunes correspondiente
        LocalDate monday = requestedDate.with(TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));
        User currentUser = userService.getAuthenticatedUser();

        MealPlan mealPlan = mealPlanRepository.findByUserIdAndWeekStart(currentUser.getId(), monday)
                .orElseGet(() -> {
                    MealPlan newPlan = new MealPlan();
                    newPlan.setUser(currentUser);
                    newPlan.setWeekStart(monday);
                    return mealPlanRepository.save(newPlan);
                });

        List<MealPlanRecipe> planEntries = mealPlanRecipeRepository.findByMealPlanId(mealPlan.getId());
        List<EntryResponse> entryResponses = new ArrayList<>();
        for (MealPlanRecipe entry : planEntries) {
            entryResponses.add(toEntryResponse(entry));
        }

        return new MealPlanResponse(mealPlan.getId(), mealPlan.getWeekStart(), entryResponses);
    }

    //POST /api/meal-plans/{id}/entries (añade una receta a un hueco)
    @Transactional
    public EntryResponse addEntry(Long mealPlanId, EntryRequest request) {
        MealPlan mealPlan = mealPlanRepository.findById(mealPlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Planificador semanal", mealPlanId));

        checkPlanOwner(mealPlan);

        Recipe recipe = recipeRepository.findById(request.recipeId())
                .orElseThrow(() -> new ResourceNotFoundException("Receta", request.recipeId()));

        MealPlanRecipe entry = new MealPlanRecipe();
        entry.setMealPlan(mealPlan);
        entry.setRecipe(recipe);
        entry.setDayOfWeek(request.dayOfWeek());
        entry.setMealType(request.mealType());

        MealPlanRecipe savedEntry = mealPlanRecipeRepository.save(entry);
        return toEntryResponse(savedEntry);
    }


    //DELETE /api/meal-plan-entries/{id} (quita una receta de un hueco del planificador)
    @Transactional
    public void deleteEntry(Long entryId) {
        MealPlanRecipe entry = mealPlanRecipeRepository.findById(entryId)
                .orElseThrow(() -> new ResourceNotFoundException("Entrada del planificador", entryId));

        checkPlanOwner(entry.getMealPlan());

        mealPlanRecipeRepository.delete(entry);
    }

    //GET /api/meal-plans/{id}/shopping-list (calcula la  lista de la compra)
    @Transactional(readOnly = true)
    public ShopListResponse getShoppingList(Long mealPlanId) {
        MealPlan mealPlan = mealPlanRepository.findById(mealPlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Planificador semanal", mealPlanId));

        checkPlanOwner(mealPlan);

        List<ShoppingListItemProjection> projections = mealPlanRecipeRepository.calculateShoppingList(mealPlanId);
        List<ShopListResponse.ItemShopList> items = new ArrayList<>();

        for (ShoppingListItemProjection p : projections) {
            items.add(new ShopListResponse.ItemShopList(
                    p.getIngredientId(),
                    p.getIngredientName(),
                    p.getUnit(),
                    p.getTotalQuantity()
            ));
        }

        return new ShopListResponse(mealPlan.getId(), mealPlan.getWeekStart(), items);
    }


    // --- Métodos auxiliares ---
    //Comprobación para que solo el dueño del planificador pueda hacer modificaciones
    private void checkPlanOwner(MealPlan mealPlan) {
        User currentUser = userService.getAuthenticatedUser();
        if (!mealPlan.getUser().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("No tienes permiso para acceder o modificar este planificador");
        }
    }

    //Método para crear la EntryResponse necesaria para el getOrCreateMealPlan y el addEntry
    private EntryResponse toEntryResponse(MealPlanRecipe entry) {
        EntryResponse.RecipeSummary recipeSummary = new EntryResponse.RecipeSummary(
                entry.getRecipe().getId(),
                entry.getRecipe().getTitle()
        );
        return new EntryResponse(
                entry.getId(),
                entry.getDayOfWeek(),
                entry.getMealType(),
                recipeSummary
        );
    }
}
