package app.spartan.challenges;

import app.spartan.common.ApiException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/challenges")
public class ChallengeController {

  private final ConcurrentHashMap<String, Map<String, Object>> challenges = new ConcurrentHashMap<>();

  public record CreateChallengeRequest(
      String title,
      String description,
      String goalType,
      Double goalTarget,
      String startsAt,
      String endsAt,
      Boolean isPrivate
  ) {}

  public record InviteRequest(String inviteeUsername) {}

  @GetMapping
  public List<Map<String, Object>> list() {
    return new ArrayList<>(challenges.values());
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Object> create(Authentication auth, @RequestBody CreateChallengeRequest body) {
    String id = UUID.randomUUID().toString();
    Map<String, Object> challenge = new LinkedHashMap<>();
    challenge.put("id", id);
    challenge.put("ownerId", auth.getName());
    challenge.put("title", body.title() == null ? "Desafio Spartan" : body.title());
    challenge.put("description", body.description() == null ? "" : body.description());
    challenge.put("goalType", body.goalType() == null ? "POINTS" : body.goalType());
    challenge.put("goalTarget", body.goalTarget() == null ? 100 : body.goalTarget());
    challenge.put("status", "ACTIVE");
    challenge.put("startsAt", body.startsAt() == null ? Instant.now().toString() : body.startsAt());
    challenge.put(
        "endsAt",
        body.endsAt() == null
            ? Instant.now().plusSeconds(7L * 24 * 3600).toString()
            : body.endsAt()
    );
    challenge.put("isPrivate", body.isPrivate() == null || body.isPrivate());
    challenge.put("inviteCode", UUID.randomUUID().toString().substring(0, 8));
    challenge.put("createdAt", Instant.now().toString());
    challenges.put(id, challenge);
    return challenge;
  }

  @GetMapping("/{id}")
  public Map<String, Object> byId(@PathVariable String id) {
    Map<String, Object> challenge = challenges.get(id);
    if (challenge == null) {
      throw ApiException.notFound("Desafio não encontrado.");
    }
    return challenge;
  }

  @GetMapping("/{id}/leaderboard")
  public List<Map<String, Object>> leaderboard(@PathVariable String id, Authentication auth) {
    if (!challenges.containsKey(id)) {
      throw ApiException.notFound("Desafio não encontrado.");
    }
    Map<String, Object> row = new LinkedHashMap<>();
    row.put("userId", auth.getName());
    row.put("rank", 1);
    row.put("points", 120);
    row.put("displayName", "Você");
    return List.of(row);
  }

  @PostMapping("/{id}/invites")
  @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Object> invite(
      @PathVariable String id,
      @RequestBody InviteRequest body,
      Authentication auth
  ) {
    if (!challenges.containsKey(id)) {
      throw ApiException.notFound("Desafio não encontrado.");
    }
    Map<String, Object> invite = new LinkedHashMap<>();
    invite.put("challengeId", id);
    invite.put("invitedBy", auth.getName());
    invite.put("inviteeUsername", body.inviteeUsername() == null ? "" : body.inviteeUsername());
    invite.put("status", "PENDING");
    invite.put("createdAt", Instant.now().toString());
    return invite;
  }
}
