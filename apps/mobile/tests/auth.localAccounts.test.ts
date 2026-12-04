import { startAccountSession } from '../src/stores/accountSession';
import { useAuthStore } from '../src/stores/authStore';

describe('authStore localAccounts', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isHydrated: true,
      isAuthenticated: false,
      hasCompletedOnboarding: false,
      user: null,
      localAccounts: [],
      isLoading: false,
      error: null,
    });
  });

  it('permite cadastro, logout e reentrada', async () => {
    const registered = await useAuthStore.getState().register({
      name: 'Ana Demo',
      username: 'anademo',
      email: 'ana.demo@example.com',
      password: 'Spartan1',
    });
    expect(registered).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    const created = useAuthStore.getState().user;
    if (created) await startAccountSession(created);

    useAuthStore.getState().completeOnboarding({
      displayName: 'Ana Demo',
      username: 'anademo',
      bio: 'Teste',
    });
    expect(useAuthStore.getState().hasCompletedOnboarding).toBe(true);

    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().localAccounts).toHaveLength(1);

    const loggedIn = await useAuthStore.getState().login(
      'ana.demo@example.com',
      'Spartan1',
    );
    expect(loggedIn).toBe(true);
    const user = useAuthStore.getState().user;
    if (user) await startAccountSession(user);
    expect(useAuthStore.getState().user?.username).toBe('anademo');
    expect(useAuthStore.getState().hasCompletedOnboarding).toBe(true);
  });

  it('rejeita senha fraca no cadastro', async () => {
    const ok = await useAuthStore.getState().register({
      name: 'Ana Demo',
      username: 'anademo2',
      email: 'ana2@example.com',
      password: 'senhafraca',
    });
    expect(ok).toBe(false);
    expect(useAuthStore.getState().error).toMatch(/maiúscula|número/i);
  });
});
