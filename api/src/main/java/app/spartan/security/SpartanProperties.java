package app.spartan.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "spartan.security")
public record SpartanProperties(
    String jwtSecret,
    long accessTokenTtlMinutes,
    long refreshTokenTtlDays
) {}
