
package org.example.backend.Customer.repo;

import org.example.backend.Customer.entity.Customer;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository
        extends JpaRepository<Customer, Long> {

    // Find customer during phone + PIN login
    Optional<Customer> findByPhoneNumber(String phoneNumber);

    // Find only active customers during JWT authentication
    Optional<Customer> findByIdAndActiveTrue(Long id);

    // Get all customers, newest first
    List<Customer> findAllByOrderByCreatedAtDesc();

    // Check duplicate phone number during creation
    boolean existsByPhoneNumber(String phoneNumber);

    // Check duplicate phone number during customer update
    boolean existsByPhoneNumberAndIdNot(
            String phoneNumber,
            Long id
    );
}
