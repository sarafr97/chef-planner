package com.example.goodcooking.exceptions;

//(404 Not found)
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String resource, Long id) {
        super(resource + " no encontrado con ID: " + id);
    }

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
