export type IntegrationProvider = 'STRAVA' | 'APPLE_HEALTH' | 'HEALTH_CONNECT';

export type IntegrationStatus =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'SYNCING'
  | 'ERROR';

export type Integration = {
  provider: IntegrationProvider;
  name: string;
  description: string;
  status: IntegrationStatus;
  lastSyncedAt?: string;
  platforms: Array<'ios' | 'android' | 'web'>;
  note: string;
};
