package app.spartan.social;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.LinkedHashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SocialStoreTest {

  @Test
  void tracksLikesAndCommentsPerPost() {
    SocialStore store = new SocialStore();
    store.like("post-1", "user-a");
    store.like("post-1", "user-b");

    Map<String, Object> comment = new LinkedHashMap<>();
    comment.put("id", "c1");
    comment.put("body", "Bom treino");
    store.addComment("post-1", comment);

    assertEquals(2, store.likesCount("post-1"));
    assertEquals(1, store.commentsCount("post-1"));
    assertTrue(store.likedBy("post-1", "user-a"));
  }
}
