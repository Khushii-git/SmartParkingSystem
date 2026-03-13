package com.smartparking.security;

import com.smartparking.entity.User;
import com.smartparking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Find users with plain text "password123" and encode them
        List<User> users = userRepository.findAll();
        for (User user : users) {
            if ("password123".equals(user.getPassword())) {
                user.setPassword(passwordEncoder.encode("password123"));
                userRepository.save(user);
                System.out.println("Encoded password for user: " + user.getEmail());
            }
        }
    }
}
