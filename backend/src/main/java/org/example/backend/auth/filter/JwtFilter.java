
package org.example.backend.auth.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.example.backend.Customer.entity.Customer;
import org.example.backend.Customer.repo.CustomerRepository;

import org.example.backend.auth.CustomerUserDetails;
import org.example.backend.auth.service.UserDetailService;
import org.example.backend.auth.util.JwtUtils;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;
    private final UserDetailService userDetailService;
    private final CustomerRepository customerRepository;

    public JwtFilter(
            JwtUtils jwtUtils,
            UserDetailService userDetailService,
            CustomerRepository customerRepository
    ) {
        this.jwtUtils = jwtUtils;
        this.userDetailService = userDetailService;
        this.customerRepository = customerRepository;
    }

    // =========================================
    // SKIP CORS PREFLIGHT REQUESTS
    // =========================================

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {

        return "OPTIONS".equalsIgnoreCase(request.getMethod());
    }

    // =========================================
    // JWT FILTER
    // =========================================

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        // Guest/public requests do not need JWT authentication.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {

            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                // Check token expiration.
                if (jwtUtils.isTokenExpired(token)) {
                    SecurityContextHolder.clearContext();
                    filterChain.doFilter(request, response);
                    return;
                }

                String accountType = jwtUtils.extractAccountType(token);

                if ("CUSTOMER".equals(accountType)) {

                    authenticateCustomer(token, request);

                } else if ("ADMIN".equals(accountType)) {

                    authenticateAdmin(token, request);

                } else {

                    SecurityContextHolder.clearContext();
                }
            }

        } catch (Exception e) {

            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }

    // =========================================
    // CUSTOMER AUTHENTICATION
    // =========================================

    private void authenticateCustomer(
            String token,
            HttpServletRequest request
    ) {

        Long customerId = Long.valueOf(
                jwtUtils.extractUser(token)
        );

        Customer customer = customerRepository
                .findByIdAndActiveTrue(customerId)
                .orElse(null);

        if (customer == null) {
            return;
        }

        if (!"CUSTOMER".equals(customer.getRole())) {
            return;
        }

        CustomerUserDetails customerDetails =
                new CustomerUserDetails(customer);

        if (!customerDetails.isEnabled()) {
            return;
        }

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        customerDetails,
                        null,
                        customerDetails.getAuthorities()
                );

        authentication.setDetails(
                new WebAuthenticationDetailsSource()
                        .buildDetails(request)
        );

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);
    }

    // =========================================
    // ADMIN / SUBADMIN AUTHENTICATION
    // =========================================

    private void authenticateAdmin(
            String token,
            HttpServletRequest request
    ) {

        if (!jwtUtils.validation(token)) {
            return;
        }

        Long userId = Long.valueOf(
                jwtUtils.extractUser(token)
        );

        UserDetails userDetails =
                userDetailService.loadUserById(userId);

        if (userDetails == null || !userDetails.isEnabled()) {
            return;
        }

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );

        authentication.setDetails(
                new WebAuthenticationDetailsSource()
                        .buildDetails(request)
        );

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);
    }
}









