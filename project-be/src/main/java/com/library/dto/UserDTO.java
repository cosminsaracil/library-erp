package com.library.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private String phone;
    private Boolean isActive;
    private String role;
    private String idDocumentPath;
    private LocalDateTime createdAt;
}

