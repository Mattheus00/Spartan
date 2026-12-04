package app.spartan.media;

import java.time.Instant;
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
@RequestMapping("/api/v1/media")
public class MediaController {

  public record PresignRequest(String contentType, String filename) {}

  @PostMapping("/presigned-upload")
  @ResponseStatus(HttpStatus.CREATED)
  public Map<String, Object> presign(Authentication auth, @RequestBody PresignRequest body) {
    String id = UUID.randomUUID().toString();
    String key = "uploads/" + auth.getName() + "/" + id;
    // Stub: URL fictícia até credenciais R2.
    return Map.of(
        "mediaId", id,
        "objectKey", key,
        "uploadUrl", "https://example.invalid/r2-presign/" + key,
        "expiresAt", Instant.now().plusSeconds(900).toString(),
        "headers", Map.of("Content-Type", body.contentType() == null ? "image/jpeg" : body.contentType())
    );
  }

  @PostMapping("/{id}/confirm")
  public Map<String, Object> confirm(@PathVariable String id, Authentication auth) {
    return Map.of(
        "mediaId", id,
        "ownerId", auth.getName(),
        "status", "READY",
        "confirmedAt", Instant.now().toString()
    );
  }
}
