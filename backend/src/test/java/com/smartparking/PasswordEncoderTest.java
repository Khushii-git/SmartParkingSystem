package com.smartparking;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

class PasswordEncoderTest {
    @Test
    void testEncode() {
        System.out.println("HASH_OUTPUT_START");
        System.out.println(new BCryptPasswordEncoder().encode("password123"));
        System.out.println("HASH_OUTPUT_END");
    }
}
