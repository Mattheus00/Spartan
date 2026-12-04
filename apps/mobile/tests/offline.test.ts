import { useAppStore } from '../src/stores/appStore';
import { useOfflineStore } from '../src/stores/offlineStore';

describe('offline queue', () => {
  beforeEach(() => {
    useOfflineStore.setState({
      isOnline: false,
      pending: [],
    });
  });

  it('enfileira treino como LOCAL_DRAFT quando offline', () => {
    const item = useOfflineStore.getState().enqueueWorkout({
      type: 'STRENGTH',
      durationMinutes: 45,
      description: 'Treino offline',
    });

    expect(item.syncStatus).toBe('LOCAL_DRAFT');
    expect(useOfflineStore.getState().pending).toHaveLength(1);
  });

  it('sincroniza fila ao voltar online', async () => {
    const before = useAppStore.getState().activities.length;

    useOfflineStore.getState().enqueueWorkout({
      type: 'RUNNING',
      durationMinutes: 30,
    });
    useOfflineStore.getState().setOnline(true);

    const result = await useOfflineStore.getState().syncAll();
    expect(result.synced).toBe(1);
    expect(useOfflineStore.getState().pending).toHaveLength(0);
    expect(useAppStore.getState().activities.length).toBe(before + 1);
  });

  it('não sincroniza se continuar offline', async () => {
    useOfflineStore.getState().enqueueWorkout({
      type: 'WALKING',
      durationMinutes: 20,
    });
    const result = await useOfflineStore.getState().syncAll();
    expect(result.synced).toBe(0);
    expect(useOfflineStore.getState().pending).toHaveLength(1);
  });
});
