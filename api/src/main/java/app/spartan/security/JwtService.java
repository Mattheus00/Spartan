package app.spartan.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

  private final SpartanProperties properties;
  private final SecretKey key;

  public JwtService(SpartanProperties properties) {
    this.properties = properties;
    byte[] secret = properties.jwtSecret().getBytes(StandardCharsets.UTF_8);
    if (secret.length < 32) {
      // Garante 256 bits para HS256 em ambiente local.
      secret = (properties.jwtSecret() + "0123456789abcdef0123456789abcdef")
          .substring(0, 32)
          .getBytes(StandardCharsets.UTF_8);
    }
    this.key = Keys.hmacShaKeyFor(secret);
  }

  public String createAccessToken(String userId, String email) {
    Instant now = Instant.now();
    Instant exp = now.plusSeconds(properties.accessTokenTtlMinutes() * 60);
    return Jwts.builder()
        .id(UUID.randomUUID().toString())
        .subject(userId)
        .claims(Map.of("email", email, "typ", "access"))
        .issuedAt(Date.from(now))
        .expiration(Date.from(exp))
        .signWith(key)
        .compact();
  }

  public String createRefreshToken(String userId) {
    Instant now = Instant.now();
    Instant exp = now.plusSeconds(properties.refreshTokenTtlDays() * 24 * 60 * 60);
    return Jwts.builder()
        .id(UUID.randomUUID().toString())
        .subject(userId)
        .claims(Map.of("typ", "refresh"))
        .issuedAt(Date.from(now))
        .expiration(Date.from(exp))
        .signWith(key)
        .compact();
  }

  public Claims parse(String token) {
    return Jwts.parser()
        .verifyWith(key)
        .build()
        .parseSignedClaims(token)
        .getPayload();
  }
}
