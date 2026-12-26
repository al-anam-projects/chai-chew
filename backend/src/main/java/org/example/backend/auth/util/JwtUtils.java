
package org.example.backend.auth.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.example.backend.auth.service.UserDetailService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtils {

    private final UserDetailService userDetailService;

    // JWT SECRET FROM ENVIRONMENT VARIABLE
    private final SecretKey KEY;

    // JWT EXPIRATION TIME (30 DAYS)
    private static final long EXPIRATION =
            1000L * 60 * 60 * 24 * 30;

    public JwtUtils(
            UserDetailService userDetailService,
            @Value("${jwt.secret}") String secret
    ) {

        this.userDetailService = userDetailService;

        // Decode Base64 secret and generate signing key
        this.KEY = Keys.hmacShaKeyFor(
                Decoders.BASE64.decode(secret)
        );
    }

    // GENERATE ADMIN / SUBADMIN TOKEN
    public String generateToken(Long id) {

        return Jwts.builder()
                .subject(String.valueOf(id))
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + EXPIRATION)
                )
                .signWith(KEY)
                .compact();
    }

    // GENERATE CUSTOMER TOKEN
    public String generateCustomerToken(Long customerId) {

        return Jwts.builder()
                .subject(String.valueOf(customerId))
                .claim("accountType", "CUSTOMER")
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + EXPIRATION)
                )
                .signWith(KEY)
                .compact();
    }

    // EXTRACT USER ID
    public String extractUser(String token) {

        return extractClaims(token).getSubject();
    }

    // EXTRACT CLAIMS
    private Claims extractClaims(String token) {

        return Jwts.parser()
                .verifyWith(KEY)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // EXTRACT ACCOUNT TYPE
    public String extractAccountType(String token) {

        Object accountType =
                extractClaims(token).get("accountType");

        // Existing ADMIN / SUBADMIN tokens have no accountType
        return accountType == null
                ? "ADMIN"
                : accountType.toString();
    }

    // VALIDATE ADMIN / SUBADMIN TOKEN
    public boolean validation(String token) {

        try {

            if (isTokenExpired(token)) {
                return false;
            }

            Long id = Long.valueOf(extractUser(token));

            UserDetails userDetails =
                    userDetailService.loadUserById(id);

            return userDetails != null;

        } catch (Exception e) {

            return false;
        }
    }

    // CHECK TOKEN EXPIRATION
    public boolean isTokenExpired(String token) {

        try {

            Date expiration =
                    extractClaims(token).getExpiration();

            return expiration == null ||
                    expiration.before(new Date());

        } catch (Exception e) {

            return true;
        }
    }
}
