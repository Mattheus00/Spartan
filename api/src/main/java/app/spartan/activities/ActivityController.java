package app.spartan.activities;

import app.spartan.common.ApiException;
import app.spartan.social.SocialStore;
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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class ActivityController {

  private final ConcurrentHashMap<String, Map<String, Object>> byIdempotency = new ConcurrentHashMap<>();
  private final List<Map<String, Object>> activities = new ArrayList<>();
  private final List<Map<String, Object>> feed = new ArrayList<>();
  private final SocialStore socialStore;

  public ActivityController(SocialStore socialStore) {
    this.socialStore = socialStore;
  }

  public record CreateActivityRequest(
      String type,
      String source,
      String startedAt,
      String endedAt,
      Integer durationSeconds,
      Double distanceMeters,
      String description,
      String visibility
  ) {}

  @GetMapping("/activities")
  public List<Map<String, Object>> list(Authentication auth) {
    return activities.stream()
        .filter(a -> auth.getName().equals(a.get("userId")))
        .toList();
  }

  @PostMapping("/activities")
  @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Object> create(
      Authentication auth,
      @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
      @RequestBody CreateActivityRequest body
  ) {
    if (idempotencyKey != null && byIdempotency.containsKey(idempotencyKey)) {
      throw ApiException.conflict(
          "ACTIVITY_ALREADY_REGISTERED",
          "Esta atividade já foi registrada."
      );
    }

    String id = UUID.randomUUID().toString();
    Map<String, Object> activity = new LinkedHashMap<>();
    activity.put("id", id);
    activity.put("userId", auth.getName());
    activity.put("type", body.type() == null ? "OTHER" : body.type());
    activity.put("source", body.source() == null ? "MANUAL" : body.source());
    activity.put("status", "VALIDATED");
    activity.put("startedAt", body.startedAt() == null ? Instant.now().toString() : body.startedAt());
    activity.put("endedAt", body.endedAt() == null ? Instant.now().toString() : body.endedAt());
    activity.put("durationSeconds", body.durationSeconds() == null ? 0 : body.durationSeconds());
    activity.put("distanceMeters", body.distanceMeters() == null ? 0 : body.distanceMeters());
    activity.put("visibility", body.visibility() == null ? "FRIENDS" : body.visibility());
    activity.put("createdAt", Instant.now().toString());

    synchronized (activities) {
      activities.add(activity);
      Map<String, Object> post = new LinkedHashMap<>();
      post.put("id", UUID.randomUUID().toString());
      post.put("activityId", id);
      post.put("authorId", auth.getName());
      post.put("body", body.description() == null ? "" : body.description());
      post.put("likesCount", 0);
      post.put("commentsCount", 0);
      post.put("likedByMe", false);
      post.put("createdAt", Instant.now().toString());
      feed.add(0, post);
    }

    if (idempotencyKey != null) {
      byIdempotency.put(idempotencyKey, activity);
    }
    return activity;
  }

  @GetMapping("/feed")
  public List<Map<String, Object>> feed(Authentication auth) {
    synchronized (activities) {
      String userId = auth == null ? "" : auth.getName();
      return feed.stream().map(post -> {
        Map<String, Object> enriched = new LinkedHashMap<>(post);
        String postId = String.valueOf(post.get("id"));
        enriched.put("likesCount", socialStore.likesCount(postId));
        enriched.put("commentsCount", socialStore.commentsCount(postId));
        enriched.put("likedByMe", socialStore.likedBy(postId, userId));
        return enriched;
      }).toList();
    }
  }
}
