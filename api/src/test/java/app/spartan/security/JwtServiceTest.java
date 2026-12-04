package app.spartan.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class JwtServiceTest {

  @Test
  void issuesAndParsesAccessToken() {
    JwtService jwt = new JwtService(new SpartanProperties("test-secret-key-32-chars-min!!", 15, 30));
    String token = jwt.createAccessToken("user-1", "matheus@spartan.app");
    var claims = jwt.parse(token);
    assertEquals("user-1", claims.getSubject());
    assertEquals("access", claims.get("typ"));
    assertEquals("matheus@spartan.app", claims.get("email"));
  }

  @Test
  void rejectsTamperedToken() {
    JwtService a = new JwtService(new SpartanProperties("secret-aaaaaaaaaaaaaaaaaaaaaa", 15, 30));
    JwtService b = new JwtService(new SpartanProperties("secret-bbbbbbbbbbbbbbbbbbbbbb", 15, 30));
    String token = a.createAccessToken("user-1", "a@b.com");
    assertThrows(Exception.class, () -> b.parse(token));
  }
}
