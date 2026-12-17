package com.lms.userservice.repository;

import com.lms.userservice.model.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    org.springframework.data.domain.Page<User> findByRoleAndEmailContainingIgnoreCase(
        com.lms.userservice.model.UserRole role, String email, org.springframework.data.domain.Pageable page);
}

