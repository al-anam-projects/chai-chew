
package org.example.backend.Customer.service;

import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;

import org.example.backend.Customer.dto.CustomerCreateRequestDTO;
import org.example.backend.Customer.dto.CustomerLoginRequestDTO;
import org.example.backend.Customer.dto.CustomerLoginResponseDTO;
import org.example.backend.Customer.dto.CustomerResponseDTO;
import org.example.backend.Customer.dto.CustomerUpdateRequestDTO;
import org.example.backend.Customer.dto.CustomerResetPinRequestDTO;

import org.example.backend.Customer.entity.Customer;
import org.example.backend.Customer.repo.CustomerRepository;

import org.example.backend.auth.util.JwtUtils;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    // ADMIN - CREATE CUSTOMER
    @Transactional
    public CustomerResponseDTO createCustomer(CustomerCreateRequestDTO request) {

        validateName(request.getCustomerName());
        validatePhone(request.getPhoneNumber());
        validatePin(request.getPinNumber());

        if (customerRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phone number already registered"
            );
        }

        Customer customer = new Customer();

        customer.setCustomerName(request.getCustomerName().trim());
        customer.setPhoneNumber(request.getPhoneNumber());
        customer.setPinNumber(
                passwordEncoder.encode(request.getPinNumber())
        );
        customer.setRole("CUSTOMER");
        customer.setActive(true);

        return convertToResponse(
                customerRepository.save(customer)
        );
    }

    // ADMIN - GET ALL CUSTOMERS
    public List<CustomerResponseDTO> getAllCustomers() {

        return customerRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN - GET CUSTOMER BY ID
    public CustomerResponseDTO getCustomerById(Long id) {

        Customer customer = findCustomer(id);

        return convertToResponse(customer);
    }

    // ADMIN - UPDATE CUSTOMER NAME AND PHONE
    @Transactional
    public CustomerResponseDTO updateCustomer(
            Long id,
            CustomerUpdateRequestDTO request
    ) {

        Customer customer = findCustomer(id);

        validateName(request.getCustomerName());
        validatePhone(request.getPhoneNumber());

        if (customerRepository.existsByPhoneNumberAndIdNot(
                request.getPhoneNumber(),
                id
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phone number already registered"
            );
        }

        customer.setCustomerName(request.getCustomerName().trim());
        customer.setPhoneNumber(request.getPhoneNumber());

        return convertToResponse(
                customerRepository.save(customer)
        );
    }

    // ADMIN - RESET CUSTOMER PIN
    @Transactional
    public CustomerResponseDTO resetCustomerPin(
            Long id,
            CustomerResetPinRequestDTO request
    ) {

        Customer customer = findCustomer(id);

        validatePin(request.getNewPin());

        customer.setPinNumber(
                passwordEncoder.encode(request.getNewPin())
        );

        return convertToResponse(
                customerRepository.save(customer)
        );
    }

    // ADMIN - ACTIVATE / DEACTIVATE CUSTOMER
    @Transactional
    public CustomerResponseDTO updateCustomerStatus(
            Long id,
            Boolean active
    ) {

        if (active == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Active status is required"
            );
        }

        Customer customer = findCustomer(id);

        customer.setActive(active);

        return convertToResponse(
                customerRepository.save(customer)
        );
    }

    // CUSTOMER - LOGIN
    public CustomerLoginResponseDTO login(
            CustomerLoginRequestDTO request
    ) {

        Customer customer = customerRepository
                .findByPhoneNumber(request.getPhoneNumber())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid phone number or PIN"
                ));

        if (!customer.getActive()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is inactive. Contact the shop."
            );
        }

        if (!passwordEncoder.matches(
                request.getPinNumber(),
                customer.getPinNumber()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid phone number or PIN"
            );
        }

        String token = jwtUtils.generateCustomerToken(customer.getId());

        CustomerLoginResponseDTO response =
                new CustomerLoginResponseDTO();

        response.setToken(token);
        response.setAccountType("CUSTOMER");
        response.setCustomer(convertToResponse(customer));

        return response;
    }

    // CUSTOMER - GET OWN PROFILE
    public CustomerResponseDTO getMyProfile(Long customerId) {

        Customer customer = customerRepository
                .findByIdAndActiveTrue(customerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer account not found or inactive"
                ));

        return convertToResponse(customer);
    }

    // FIND CUSTOMER
    private Customer findCustomer(Long id) {

        return customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"
                ));
    }

    // CONVERT ENTITY TO RESPONSE DTO
    private CustomerResponseDTO convertToResponse(Customer customer) {

        CustomerResponseDTO response = new CustomerResponseDTO();

        response.setId(customer.getId());
        response.setCustomerName(customer.getCustomerName());
        response.setPhoneNumber(customer.getPhoneNumber());
        response.setActive(customer.getActive());
        response.setCreatedAt(customer.getCreatedAt());
        response.setUpdatedAt(customer.getUpdatedAt());

        return response;
    }

    // VALIDATE CUSTOMER NAME
    private void validateName(String name) {

        if (name == null || name.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Customer name is required"
            );
        }

        if (name.trim().length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Customer name cannot exceed 100 characters"
            );
        }
    }

    // VALIDATE PHONE NUMBER
    private void validatePhone(String phone) {

        if (phone == null || !phone.matches("\\d{10}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Phone number must contain exactly 10 digits"
            );
        }
    }

    // VALIDATE PIN
    private void validatePin(String pin) {

        if (pin == null || !pin.matches("\\d{8}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "PIN must contain exactly 8 digits"
            );
        }
    }
}
