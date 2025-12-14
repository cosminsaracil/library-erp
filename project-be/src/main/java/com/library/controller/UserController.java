package com.library.controller;

import com.library.dto.UserDTO;
import com.library.entity.User;
import com.library.repository.UserRepository;
import com.library.service.FileStorageService;
import com.library.service.UserService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "${cors.allowed-origins}")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {
    private final UserService userService;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    public UserController(UserService userService, UserRepository userRepository, FileStorageService fileStorageService) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<UserDTO>> getPendingUsers() {
        return ResponseEntity.ok(userService.getPendingUsers());
    }

    @PutMapping("/{id}/activate")
    public ResponseEntity<UserDTO> activateUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.activateUser(id));
    }

    @PutMapping("/{id}/deactivate")
    public ResponseEntity<UserDTO> deactivateUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.deactivateUser(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/id-document")
    public ResponseEntity<Resource> downloadIdDocument(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new com.library.exception.CustomExceptions.ResourceNotFoundException("User not found"));

        if (user.getIdDocumentPath() == null || user.getIdDocumentPath().isEmpty()) {
            throw new com.library.exception.CustomExceptions.ResourceNotFoundException("ID document not found for this user");
        }

        try {
            Path filePath = fileStorageService.loadFile(user.getIdDocumentPath());
            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new com.library.exception.CustomExceptions.ResourceNotFoundException("ID document file not found or not readable");
            }

            String contentType = "application/octet-stream";
            String originalFilename = user.getIdDocumentPath();
            if (originalFilename.toLowerCase().endsWith(".pdf")) {
                contentType = "application/pdf";
            } else if (originalFilename.toLowerCase().endsWith(".jpg") || originalFilename.toLowerCase().endsWith(".jpeg")) {
                contentType = "image/jpeg";
            } else if (originalFilename.toLowerCase().endsWith(".png")) {
                contentType = "image/png";
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + originalFilename + "\"")
                    .body(resource);
        } catch (Exception e) {
            throw new com.library.exception.CustomExceptions.BadRequestException("Failed to load ID document: " + e.getMessage());
        }
    }
}

