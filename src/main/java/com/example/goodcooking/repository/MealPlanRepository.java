package com.example.goodcooking.repository;

import com.example.goodcooking.model.MealPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface MealPlanRepository extends JpaRepository<MealPlan, Long> {
    // Buscar si ya existe la planificación de esa semana para ese usuario concreto
    Optional<MealPlan> findByUserIdAndWeekStart(Long userId, LocalDate weekStart);
}
