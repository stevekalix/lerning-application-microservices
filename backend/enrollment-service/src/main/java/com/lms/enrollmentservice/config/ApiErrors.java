package com.lms.enrollmentservice.config;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(feign.FeignException.class)
    public org.springframework.http.ResponseEntity<Void> downstream(feign.FeignException error) {
        int status = error.status();
        return org.springframework.http.ResponseEntity.status(
            status == 404 || status == 401 || status == 403 ? status : 503).build();
    }
    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public void conflict() {}
}
