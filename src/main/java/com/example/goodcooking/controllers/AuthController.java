package com.example.goodcooking.controllers;

import com.example.goodcooking.dtos.request.user.UserLoginRequest;
import com.example.goodcooking.dtos.request.user.UserRegisterRequest;
import com.example.goodcooking.dtos.response.user.UserAuthResponse;
import com.example.goodcooking.services.AuthService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@AllArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserAuthResponse register(@Valid @RequestBody UserRegisterRequest userRegisterRequest) {
        return authService.register(userRegisterRequest);
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public UserAuthResponse login(@Valid @RequestBody UserLoginRequest userLoginRequest) {
        return authService.login(userLoginRequest);
    }
}
