export interface Env {
  DB: D1Database;
  JWT_SECRET: string;
  ASSETS?: Fetcher;
  MEDIA?: R2Bucket;
  STRAVA_CLIENT_ID?: string;
  STRAVA_CLIENT_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  APPLE_CLIENT_ID?: string;
  REVENUECAT_WEBHOOK_SECRET?: string;
}
