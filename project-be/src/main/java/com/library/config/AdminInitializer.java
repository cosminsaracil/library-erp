package com.library.config;

import com.library.entity.User;
import com.library.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Create or update admin user
        User admin = userRepository.findByUsername("admin").orElse(null);
        
        if (admin == null) {
            // Create new admin user
            admin = new User();
            admin.setUsername("admin");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setEmail("admin@library.com");
            admin.setPhone("1234567890");
            admin.setIsActive(true);
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
            System.out.println("✓ Admin user created: username=admin, password=admin123");
        } else {
            // Update existing admin to ensure it's active and has correct password
            boolean updated = false;
            if (!admin.getIsActive()) {
                admin.setIsActive(true);
                updated = true;
            }
            if (admin.getRole() != User.Role.ADMIN) {
                admin.setRole(User.Role.ADMIN);
                updated = true;
            }
            // Update password to ensure it's correct
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            updated = true;
            
            if (updated) {
                userRepository.save(admin);
                System.out.println("✓ Admin user updated: username=admin, password=admin123, isActive=true, role=ADMIN");
            } else {
                System.out.println("✓ Admin user already exists and is configured correctly");
            }
        }
    }
}

