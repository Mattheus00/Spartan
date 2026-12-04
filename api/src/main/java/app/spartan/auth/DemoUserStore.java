package app.spartan.auth;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Store em memória para o scaffold (antes do repositório JPA).
 * Permite login demo sem depender de seed SQL.
 */
@Component
public class DemoUserStore {

  public record DemoUser(
      String id,
      String email,
      String username,
      String displayName,
      String passwordHash,
      String bio,
      boolean isPrivate,
      boolean isPro,
      int xp
  ) {}

  private final Map<String, DemoUser> byEmail = new ConcurrentHashMap<>();
  private final Map<String, DemoUser> byId = new ConcurrentHashMap<>();

  public DemoUserStore(PasswordEncoder passwordEncoder) {
    DemoUser demo = new DemoUser(
        UUID.nameUUIDFromBytes("spartan-demo".getBytes()).toString(),
        "matheus@spartan.app",
        "matheus",
        "Matheus",
        passwordEncoder.encode("Spartan123"),
        "Built by discipline.",
        false,
        true,
        2450
    );
    byEmail.put(demo.email(), demo);
    byId.put(demo.id(), demo);
  }

  public Optional<DemoUser> findByEmail(String email) {
    return Optional.ofNullable(byEmail.get(email.trim().toLowerCase()));
  }

  public Optional<DemoUser> findById(String id) {
    return Optional.ofNullable(byId.get(id));
  }

  public DemoUser register(String name, String username, String email, String passwordHash) {
    String id = UUID.randomUUID().toString();
    DemoUser user = new DemoUser(
        id,
        email.trim().toLowerCase(),
        username.trim().toLowerCase(),
        name.trim(),
        passwordHash,
        "",
        false,
        false,
        0
    );
    byEmail.put(user.email(), user);
    byId.put(user.id(), user);
    return user;
  }

  public boolean usernameTaken(String username) {
    String target = username.trim().toLowerCase();
    return byEmail.values().stream().anyMatch(u -> u.username().equals(target));
  }
}
