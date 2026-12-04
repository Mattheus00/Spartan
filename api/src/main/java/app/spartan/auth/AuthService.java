package app.spartan.auth;

import app.spartan.common.ApiException;
import app.spartan.security.JwtService;
import java.util.Map;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

  private final DemoUserStore users;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthService(DemoUserStore users, PasswordEncoder passwordEncoder, JwtService jwtService) {
    this.users = users;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  public Map<String, Object> login(String email, String password) {
    DemoUserStore.DemoUser user = users.findByEmail(email)
        .orElseThrow(() -> ApiException.unauthorized("Credenciais inválidas."));

    if (!passwordEncoder.matches(password, user.passwordHash())) {
      throw ApiException.unauthorized("Credenciais inválidas.");
    }

    return tokensFor(user);
  }

  public Map<String, Object> register(String name, String username, String email, String password) {
    if (users.findByEmail(email).isPresent()) {
      throw ApiException.conflict("EMAIL_IN_USE", "Este e-mail já está cadastrado.");
    }
    if (users.usernameTaken(username)) {
      throw ApiException.conflict("USERNAME_IN_USE", "Este nome de usuário já está em uso.");
    }

    DemoUserStore.DemoUser user = users.register(
        name,
        username,
        email,
        passwordEncoder.encode(password)
    );
    return tokensFor(user);
  }

  public Map<String, Object> refresh(String refreshToken) {
    try {
      var claims = jwtService.parse(refreshToken);
      if (!"refresh".equals(claims.get("typ"))) {
        throw ApiException.unauthorized("Refresh token inválido.");
      }
      DemoUserStore.DemoUser user = users.findById(claims.getSubject())
          .orElseThrow(() -> ApiException.unauthorized("Usuário não encontrado."));
      return tokensFor(user);
    } catch (ApiException ex) {
      throw ex;
    } catch (Exception ex) {
      throw ApiException.unauthorized("Refresh token inválido.");
    }
  }

  private Map<String, Object> tokensFor(DemoUserStore.DemoUser user) {
    return Map.of(
        "accessToken", jwtService.createAccessToken(user.id(), user.email()),
        "refreshToken", jwtService.createRefreshToken(user.id()),
        "tokenType", "Bearer",
        "user", Map.of(
            "id", user.id(),
            "email", user.email(),
            "username", user.username(),
            "displayName", user.displayName(),
            "isPro", user.isPro(),
            "xp", user.xp()
        )
    );
  }
}
