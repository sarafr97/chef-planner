package com.example.goodcooking.repository;

import com.example.goodcooking.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    // Comprobar si el email ya existe antes del registro (evita error 500 y permite devolver 409 Conflict)
    boolean existsByEmailIgnoreCase(String email);

    // Buscar al usuario por email para comprobar credenciales durante el login
    Optional<User> findByEmailIgnoreCase(String email);
}
