package app.spartan.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  public record LoginRequest(
      @Email @NotBlank String email,
      @NotBlank @Size(min = 6) String password
  ) {}

  public record RegisterRequest(
      @NotBlank String name,
      @NotBlank String username,
      @Email @NotBlank String email,
      @NotBlank @Size(min = 8) String password
  ) {}

  public record RefreshRequest(@NotBlank String refreshToken) {}

  public record ForgotRequest(@Email @NotBlank String email) {}

  @PostMapping("/login")
  public Map<String, Object> login(@Valid @RequestBody LoginRequest request) {
    return authService.login(request.email(), request.password());
  }

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Object> register(@Valid @RequestBody RegisterRequest request) {
    return authService.register(
        request.name(),
        request.username(),
        request.email(),
        request.password()
    );
  }

  @PostMapping("/refresh")
  public Map<String, Object> refresh(@Valid @RequestBody RefreshRequest request) {
    return authService.refresh(request.refreshToken());
  }

  @PostMapping("/logout")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void logout() {
    // Stateless JWT: cliente descarta tokens. Blacklist virá com Redis/Upstash se necessário.
  }

  @PostMapping("/password/forgot")
  public Map<String, String> forgot(@Valid @RequestBody ForgotRequest request) {
    return Map.of(
        "status", "ACCEPTED",
        "message", "Se o e-mail existir, enviaremos instruções.",
        "email", request.email()
    );
  }
}
