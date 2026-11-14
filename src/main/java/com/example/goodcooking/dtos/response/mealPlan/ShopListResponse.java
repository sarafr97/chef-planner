package com.example.goodcooking.dtos.response.mealPlan;

import com.example.goodcooking.model.enums.Unit;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Schema(description = "Lista de la compra consolidada para la semana")
public record ShopListResponse(

        @Schema(description = "Identificador del plan semanal asociado", example = "3")
        Long mealPlanId,

        @Schema(description = "Fecha de inicio de la semana planificada", example = "2026-11-02")
        LocalDate weekStart,

        @Schema(description = "Artículos consolidados y sumados")
        List<ItemShopList> items

) {
    @Schema(description = "Línea agregada de ingrediente para la compra")
    public record ItemShopList(

            @Schema(description = "Identificador del ingrediente", example = "5")
            Long ingredientId,

            @Schema(description = "Nombre del ingrediente", example = "Patatas")
            String ingredientName,

            @Schema(description = "Unidad de medida", example = "G")
            Unit unit,

            @Schema(description = "Cantidad total acumulada de todas las recetas de la semana", example = "1200.00")
            BigDecimal totalQuantity
    ){

    }
}
