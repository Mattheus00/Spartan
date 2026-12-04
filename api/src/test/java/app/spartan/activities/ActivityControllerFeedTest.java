package app.spartan.activities;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import app.spartan.social.SocialStore;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.Authentication;

class ActivityControllerFeedTest {

  @Test
  void feedReflectsLikesAndComments() {
    SocialStore socialStore = new SocialStore();
    ActivityController controller = new ActivityController(socialStore);
    Authentication author = mock(Authentication.class);
    when(author.getName()).thenReturn("author-1");

    Map<String, Object> activity = controller.create(
        author,
        "idem-1",
        new ActivityController.CreateActivityRequest(
            "RUNNING",
            "MANUAL",
            null,
            null,
            1800,
            5000.0,
            "Corrida",
            "FRIENDS"
        )
    );
    assertEquals("author-1", activity.get("userId"));

    List<Map<String, Object>> feedBefore = controller.feed(author);
    assertEquals(1, feedBefore.size());
    String postId = String.valueOf(feedBefore.get(0).get("id"));

    socialStore.like(postId, "author-1");
    socialStore.addComment(postId, Map.of("id", "c1", "body", "Top"));

    List<Map<String, Object>> feed = controller.feed(author);
    assertEquals(1L, feed.get(0).get("likesCount"));
    assertEquals(1, feed.get(0).get("commentsCount"));
    assertTrue((Boolean) feed.get(0).get("likedByMe"));
  }
}
