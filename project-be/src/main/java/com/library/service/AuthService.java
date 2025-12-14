package com.library.service;

import com.library.dto.AuthResponse;
import com.library.dto.LoginRequest;
import com.library.dto.RegisterRequest;
import com.library.dto.UserDTO;
import com.library.entity.User;
import com.library.exception.CustomExceptions;
import com.library.repository.UserRepository;
import com.library.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final FileStorageService fileStorageService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, 
                      JwtUtil jwtUtil, FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, MultipartFile idDocument) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new CustomExceptions.ConflictException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new CustomExceptions.ConflictException("Email already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setIsActive(false);
        user.setRole(User.Role.USER);

        if (idDocument != null && !idDocument.isEmpty()) {
            try {
                System.out.println("Registering user: " + request.getUsername() + " - ID document received: " + idDocument.getOriginalFilename());
                String filename = fileStorageService.storeFile(idDocument, "id_doc");
                user.setIdDocumentPath(filename);
                System.out.println("ID document saved with filename: " + filename);
            } catch (Exception e) {
                System.err.println("Failed to upload ID document: " + e.getMessage());
                e.printStackTrace();
                throw new CustomExceptions.BadRequestException("Failed to upload ID document: " + e.getMessage());
            }
        } else {
            System.out.println("Registering user: " + request.getUsername() + " - No ID document provided");
        }

        user = userRepository.save(user);
        System.out.println("User saved with ID document path: " + user.getIdDocumentPath());

        String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name());
        return new AuthResponse(token, "Bearer", convertToDTO(user));
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> {
                    System.out.println("Login failed: User not found - " + request.getUsername());
                    return new CustomExceptions.UnauthorizedException("Invalid credentials");
                });

        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPasswordHash());
        if (!passwordMatches) {
            System.out.println("Login failed: Password mismatch for user - " + request.getUsername());
            throw new CustomExceptions.UnauthorizedException("Invalid credentials");
        }

        if (!user.getIsActive()) {
            System.out.println("Login failed: Account not active for user - " + request.getUsername());
            throw new CustomExceptions.UnauthorizedException("Account is not activated. Please wait for admin approval.");
        }

        System.out.println("Login successful: " + request.getUsername() + " (Role: " + user.getRole() + ")");
        String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name());
        return new AuthResponse(token, "Bearer", convertToDTO(user));
    }

    public UserDTO getCurrentUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("User not found"));
        return convertToDTO(user);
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

