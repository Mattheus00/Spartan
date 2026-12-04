package app.spartan.users;

import app.spartan.auth.DemoUserStore;
import app.spartan.common.ApiException;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

  private final DemoUserStore users;

  public UserController(DemoUserStore users) {
    this.users = users;
  }

  public record PatchMeRequest(String displayName, String bio, Boolean isPrivate) {}

  @GetMapping("/me")
  public Map<String, Object> me(Authentication auth) {
    return toDto(requireUser(auth));
  }

  @PatchMapping("/me")
  public Map<String, Object> patchMe(Authentication auth, @RequestBody PatchMeRequest body) {
    DemoUserStore.DemoUser current = requireUser(auth);
    // Scaffold: resposta otimista; persistência JPA entra na próxima iteração.
    return Map.of(
        "id", current.id(),
        "email", current.email(),
        "username", current.username(),
        "displayName", body.displayName() != null ? body.displayName() : current.displayName(),
        "bio", body.bio() != null ? body.bio() : current.bio(),
        "isPrivate", body.isPrivate() != null ? body.isPrivate() : current.isPrivate(),
        "isPro", current.isPro(),
        "xp", current.xp()
    );
  }

  @GetMapping("/{id}")
  public Map<String, Object> byId(@PathVariable String id) {
    return users.findById(id)
        .map(this::toDto)
        .orElseThrow(() -> ApiException.notFound("Usuário não encontrado."));
  }

  @GetMapping("/search")
  public List<Map<String, Object>> search(@RequestParam("q") String q) {
    String query = q.trim().toLowerCase();
    return users.findByEmail("matheus@spartan.app").stream()
        .filter(u -> u.username().contains(query) || u.displayName().toLowerCase().contains(query))
        .map(this::toDto)
        .toList();
  }

  private DemoUserStore.DemoUser requireUser(Authentication auth) {
    return users.findById(auth.getName())
        .orElseThrow(() -> ApiException.unauthorized("Sessão inválida."));
  }

  private Map<String, Object> toDto(DemoUserStore.DemoUser user) {
    return Map.of(
        "id", user.id(),
        "email", user.email(),
        "username", user.username(),
        "displayName", user.displayName(),
        "bio", user.bio() == null ? "" : user.bio(),
        "isPrivate", user.isPrivate(),
        "isPro", user.isPro(),
        "xp", user.xp()
    );
  }
}
