package com.lms.enrollmentservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name="user-service")
public interface UserClient {
    record Student(long id, boolean active) {}
    @GetMapping("/auth/students/{id}")
    Student get(@PathVariable long id, @RequestHeader("Authorization") String token);
}
