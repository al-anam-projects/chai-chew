
package org.example.backend.auth;

import org.example.backend.Customer.entity.Customer;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

public class CustomerUserDetails implements UserDetails {

    private final Customer customer;

    public CustomerUserDetails(Customer customer) {
        this.customer = customer;
    }

    public Long getId() {
        return customer.getId();
    }

    public String getCustomerName() {
        return customer.getCustomerName();
    }

    public String getPhoneNumber() {
        return customer.getPhoneNumber();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {

        String role = customer.getRole();

        if (!"CUSTOMER".equals(role)) {
            return Collections.emptyList();
        }

        return Collections.singleton(
                new SimpleGrantedAuthority("ROLE_" + role)
        );
    }

    @Override
    public String getPassword() {
        return customer.getPinNumber();
    }

    @Override
    public String getUsername() {
        return customer.getPhoneNumber();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return Boolean.TRUE.equals(customer.getActive());
    }
}
