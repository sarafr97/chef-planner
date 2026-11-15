package com.example.goodcooking.exceptions;

import org.jspecify.annotations.Nullable;
import org.springframework.http.*;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.Instant;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    //Excepción para cuando fallan las validaciones en el DTO
    @Override
    protected @Nullable ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        ProblemDetail detail = createProblemDetail(HttpStatus.BAD_REQUEST);
        detail.setTitle("Ha fallado la validación");

        Map<String, String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        FieldError::getDefaultMessage,
                        (a, b) -> a
                ));

        detail.setProperty("errores", errors);

        return ResponseEntity.badRequest().body(detail);
    }


    //Para manejar los errores cuando no se encuentra una entidad
    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleResourceNotFound(ResourceNotFoundException ex){
        ProblemDetail problemDetail = createProblemDetail(HttpStatus.NOT_FOUND);
        problemDetail.setTitle(ex.getMessage());

        return problemDetail;
    }

    // Para reglas de negocio rotas o datos inválidos en lógica (400 Bad Request)
    @ExceptionHandler(BusinessException.class)
    public ProblemDetail handleBusinessException(BusinessException ex) {
        ProblemDetail problemDetail = createProblemDetail(HttpStatus.BAD_REQUEST);
        problemDetail.setTitle("Error en la operación");
        problemDetail.setDetail(ex.getMessage());
        return problemDetail;
    }

    // Para intentos de editar/borrar recursos ajenos (403 Forbidden)
    @ExceptionHandler(ForbiddenException.class)
    public ProblemDetail handleForbiddenException(ForbiddenException ex) {
        ProblemDetail problemDetail = createProblemDetail(HttpStatus.FORBIDDEN);
        problemDetail.setTitle("Acceso denegado");
        problemDetail.setDetail(ex.getMessage());
        return problemDetail;
    }

    // Para recursos duplicados o cuando existen entidades (409 Conflict)
    @ExceptionHandler(ConflictException.class)
    public ProblemDetail handleConflict(ConflictException ex) {
        ProblemDetail problemDetail = createProblemDetail(HttpStatus.CONFLICT);
        problemDetail.setTitle("Conflicto en la operación");
        problemDetail.setDetail(ex.getMessage());
        return problemDetail;
    }

    private ProblemDetail createProblemDetail(HttpStatus status){
        ProblemDetail problemDetail = ProblemDetail.forStatus(status);
        problemDetail.setProperty("timestamp", Instant.now());

        return problemDetail;
    }
}
