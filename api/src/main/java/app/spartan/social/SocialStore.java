package app.spartan.social;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class SocialStore {

  private final ConcurrentHashMap<String, Integer> likes = new ConcurrentHashMap<>();
  private final ConcurrentHashMap<String, List<Map<String, Object>>> comments =
      new ConcurrentHashMap<>();

  public boolean like(String postId, String userId) {
    likes.put(postId + ":" + userId, 1);
    return true;
  }

  public long likesCount(String postId) {
    return likes.keySet().stream().filter(key -> key.startsWith(postId + ":")).count();
  }

  public boolean likedBy(String postId, String userId) {
    return likes.containsKey(postId + ":" + userId);
  }

  public Map<String, Object> addComment(String postId, Map<String, Object> comment) {
    comments.computeIfAbsent(postId, key -> new ArrayList<>()).add(comment);
    return comment;
  }

  public int commentsCount(String postId) {
    List<Map<String, Object>> postComments = comments.get(postId);
    return postComments == null ? 0 : postComments.size();
  }

  public List<Map<String, Object>> comments(String postId) {
    List<Map<String, Object>> postComments = comments.get(postId);
    return postComments == null ? List.of() : List.copyOf(postComments);
  }
}
