package app.spartan.common;

import java.util.Map;

public record ApiError(
    String code,
    String message,
    Map<String, Object> details,
    String traceId
) {
  public static ApiError of(String code, String message) {
    return new ApiError(code, message, Map.of(), null);
  }
}
