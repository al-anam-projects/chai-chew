package org.example.backend.register.repository;

import org.example.backend.register.entity.Users;
import org.example.backend.register.entity.UserRole;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepo extends JpaRepository<Users, Long> {

    // Find active user by email
    Optional<Users> findByEmailAndDeletedAtIsNull(String email);

    // Find active user by phone number
    Optional<Users> findByPhoneNumberAndDeletedAtIsNull(String phoneNumber);

    // Find active user by email or phone number
    Optional<Users> findByEmailOrPhoneNumberAndDeletedAtIsNull(
            String email,
            String phoneNumber
    );

    // Find active user by ID
    Optional<Users> findByIdAndDeletedAtIsNull(Long id);

    // Find all active users
    List<Users> findByDeletedAtIsNull();

    // Find all inactive/deleted users
    List<Users> findByDeletedAtIsNotNull();

    // Find active users by role
    List<Users> findByRoleAndDeletedAtIsNull(UserRole role);

    // Check whether an active user already has this email
    boolean existsByEmailAndDeletedAtIsNull(String email);

    // Check whether an active user already has this phone number
    boolean existsByPhoneNumberAndDeletedAtIsNull(String phoneNumber);

    // Check whether an active account exists for a role
    boolean existsByRoleAndDeletedAtIsNull(UserRole role);
}