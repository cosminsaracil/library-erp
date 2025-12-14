package com.library.service;

import com.library.dto.UserDTO;
import com.library.entity.User;
import com.library.exception.CustomExceptions;
import com.library.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final EmailService emailService;

    public UserService(UserRepository userRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<UserDTO> getPendingUsers() {
        return userRepository.findByIsActiveFalse().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDTO activateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("User not found"));

        if (user.getIsActive()) {
            throw new CustomExceptions.BadRequestException("User is already active");
        }

        user.setIsActive(true);
        user = userRepository.save(user);

        // Send activation email
        try {
            emailService.sendAccountActivated(user.getEmail(), user.getUsername());
        } catch (Exception e) {
            // Log error but continue
        }

        return convertToDTO(user);
    }

    @Transactional
    public UserDTO deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("User not found"));

        user.setIsActive(false);
        user = userRepository.save(user);
        return convertToDTO(user);
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("User not found"));

        userRepository.delete(user);
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setIsActive(user.getIsActive());
        dto.setRole(user.getRole().name());
        dto.setIdDocumentPath(user.getIdDocumentPath());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}

