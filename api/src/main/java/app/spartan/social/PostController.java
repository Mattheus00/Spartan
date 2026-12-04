package app.spartan.social;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/posts")
public class PostController {

  private final SocialStore socialStore;

  public PostController(SocialStore socialStore) {
    this.socialStore = socialStore;
  }

  public record CommentRequest(String body) {}

  @PostMapping("/{id}/likes")
  public Map<String, Object> like(@PathVariable String id, Authentication auth) {
    socialStore.like(id, auth.getName());
    return Map.of(
        "postId", id,
        "liked", true,
        "likesCount", socialStore.likesCount(id)
    );
  }

  @PostMapping("/{id}/comments")
  @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Object> comment(
      @PathVariable String id,
      @RequestBody CommentRequest body,
      Authentication auth
  ) {
    Map<String, Object> comment = new LinkedHashMap<>();
    comment.put("id", UUID.randomUUID().toString());
    comment.put("postId", id);
    comment.put("authorId", auth.getName());
    comment.put("body", body.body() == null ? "" : body.body());
    comment.put("createdAt", Instant.now().toString());
    return socialStore.addComment(id, comment);
  }
}
