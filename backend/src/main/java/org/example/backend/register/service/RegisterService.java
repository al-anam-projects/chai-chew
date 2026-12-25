
package org.example.backend.register.service;

import lombok.RequiredArgsConstructor;

import org.example.backend.register.dto.RegisterRequestDTO;
import org.example.backend.register.dto.AdminPasswordChangeRequestDTO;
import org.example.backend.register.entity.Users;
import org.example.backend.register.entity.UserRole;
import org.example.backend.register.repository.UserRepo;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RegisterService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;

    // REGISTER SUBADMIN
    @Transactional
    public Users registerUser(RegisterRequestDTO requestDTO) {

        String email = requestDTO.getEmail()
                .trim()
                .toLowerCase();

        String phone = requestDTO.getPhoneNumber().trim();

        // Only SUBADMIN accounts can be created through this service
        if (requestDTO.getRole() != UserRole.SUBADMIN) {
            throw new IllegalArgumentException(
                    "Only SUBADMIN accounts can be created through this service"
            );
        }

        // Check duplicate email
        if (userRepo.findByEmailAndDeletedAtIsNull(email).isPresent()) {
            throw new IllegalArgumentException(
                    "Email already registered"
            );
        }

        // Check duplicate phone
        if (userRepo.findByPhoneNumberAndDeletedAtIsNull(phone).isPresent()) {
            throw new IllegalArgumentException(
                    "Phone number already registered"
            );
        }

        Users user = new Users();

        user.setFullName(requestDTO.getFullName().trim());
        user.setEmail(email);

        // Hash password
        user.setPassword(
                passwordEncoder.encode(requestDTO.getPassword())
        );

        user.setPhoneNumber(phone);

        // Hash PIN
        user.setPinNumber(
                passwordEncoder.encode(requestDTO.getPinNumber())
        );

        // Role is always SUBADMIN
        user.setRole(UserRole.SUBADMIN);

        return userRepo.save(user);
    }

    // ADMIN CHANGES SUBADMIN PASSWORD
    @Transactional
    public void changeSubAdminPassword(
            Long userId,
            AdminPasswordChangeRequestDTO requestDTO
    ) {

        Users user = userRepo.findByIdAndDeletedAtIsNull(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        // Only SUBADMIN password can be changed
        if (user.getRole() != UserRole.SUBADMIN) {
            throw new IllegalArgumentException(
                    "Password can only be changed for SUBADMIN accounts"
            );
        }

        // Hash the new password
        user.setPassword(
                passwordEncoder.encode(requestDTO.getNewPassword())
        );

        userRepo.save(user);
    }
}
