
package org.example.backend.register.service;

import lombok.RequiredArgsConstructor;

import org.example.backend.register.dto.RegisterRequestDTO;
import org.example.backend.register.dto.AdminPasswordChangeRequestDTO;
import org.example.backend.register.dto.UserResponseDTO;
import org.example.backend.register.entity.Users;
import org.example.backend.register.entity.UserRole;
import org.example.backend.register.repository.UserRepo;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RegisterService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;

    // ADD SUBADMIN
    @Transactional
    public Users registerUser(RegisterRequestDTO requestDTO) {

        String email = requestDTO.getEmail()
                .trim()
                .toLowerCase();

        String phone = requestDTO.getPhoneNumber().trim();

        if (requestDTO.getRole() != UserRole.SUBADMIN) {
            throw new IllegalArgumentException(
                    "Only SUBADMIN accounts can be created"
            );
        }

        if (userRepo.findByEmailAndDeletedAtIsNull(email).isPresent()) {
            throw new IllegalArgumentException(
                    "Email already registered"
            );
        }

        if (userRepo.findByPhoneNumberAndDeletedAtIsNull(phone).isPresent()) {
            throw new IllegalArgumentException(
                    "Phone number already registered"
            );
        }

        Users user = new Users();

        user.setFullName(requestDTO.getFullName().trim());
        user.setEmail(email);
        user.setPhoneNumber(phone);

        user.setPassword(
                passwordEncoder.encode(requestDTO.getPassword())
        );

        user.setPinNumber(
                passwordEncoder.encode(requestDTO.getPinNumber())
        );

        user.setRole(UserRole.SUBADMIN);

        return userRepo.save(user);
    }

    // GET ALL ACTIVE USERS
    @Transactional(readOnly = true)
    public List<UserResponseDTO> getAllUsers() {

        return userRepo.findByDeletedAtIsNull()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // GET USER DETAILS BY ID
    @Transactional(readOnly = true)
    public UserResponseDTO getUserById(Long userId) {

        Users user = userRepo.findByIdAndDeletedAtIsNull(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        return convertToDTO(user);
    }

    // SOFT DELETE SUBADMIN
    @Transactional
    public void deleteSubAdmin(Long userId) {

        Users user = userRepo.findByIdAndDeletedAtIsNull(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        if (user.getRole() != UserRole.SUBADMIN) {
            throw new IllegalArgumentException(
                    "ADMIN accounts cannot be deleted"
            );
        }

        user.setDeletedAt(LocalDateTime.now());

        userRepo.save(user);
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

        if (user.getRole() != UserRole.SUBADMIN) {
            throw new IllegalArgumentException(
                    "Only SUBADMIN passwords can be changed here"
            );
        }

        user.setPassword(
                passwordEncoder.encode(requestDTO.getNewPassword())
        );

        userRepo.save(user);
    }

    // ADMIN CHANGES SUBADMIN PIN
    @Transactional
    public void changeSubAdminPin(
            Long userId,
            String newPin
    ) {

        Users user = userRepo.findByIdAndDeletedAtIsNull(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        if (user.getRole() != UserRole.SUBADMIN) {
            throw new IllegalArgumentException(
                    "Only SUBADMIN PINs can be changed here"
            );
        }

        user.setPinNumber(passwordEncoder.encode(newPin));

        userRepo.save(user);
    }

    // ADMIN CHANGES OWN PASSWORD
    @Transactional
    public void changeOwnPassword(
            Long adminId,
            String oldPassword,
            String newPassword
    ) {

        Users admin = getActiveAdmin(adminId);

        if (!passwordEncoder.matches(oldPassword, admin.getPassword())) {
            throw new IllegalArgumentException(
                    "Current password is incorrect"
            );
        }

        admin.setPassword(passwordEncoder.encode(newPassword));

        userRepo.save(admin);
    }

    // ADMIN CHANGES OWN PIN
    @Transactional
    public void changeOwnPin(
            Long adminId,
            String oldPin,
            String newPin
    ) {

        Users admin = getActiveAdmin(adminId);

        if (!passwordEncoder.matches(oldPin, admin.getPinNumber())) {
            throw new IllegalArgumentException(
                    "Current PIN is incorrect"
            );
        }

        admin.setPinNumber(passwordEncoder.encode(newPin));

        userRepo.save(admin);
    }

    // FIND ACTIVE ADMIN
    private Users getActiveAdmin(Long adminId) {

        Users admin = userRepo.findByIdAndDeletedAtIsNull(adminId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Admin not found")
                );

        if (admin.getRole() != UserRole.ADMIN) {
            throw new IllegalArgumentException(
                    "Only ADMIN accounts can perform this operation"
            );
        }

        return admin;
    }

    // CONVERT ENTITY TO SAFE DTO
    private UserResponseDTO convertToDTO(Users user) {

        return new UserResponseDTO(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}
