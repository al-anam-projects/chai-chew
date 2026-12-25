package org.example.backend;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class password
{

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String password = "23112004";

        String encodedPassword = encoder.encode(password);

        System.out.println("BCrypt: " + encodedPassword);
    }
}