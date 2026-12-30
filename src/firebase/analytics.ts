import {
  getAnalytics,
  isSupported,
  logEvent,
  type Analytics,
} from "firebase/analytics";
import { app, isFirebaseConfigured } from "./app";

const analytics: Promise<Analytics | undefined> = isFirebaseConfigured
  ? isSupported().then((ok) => (ok ? getAnalytics(app) : undefined))
  : Promise.resolve(undefined);

export async function track(event: string) {
  const instance = await analytics;
  if (instance) logEvent(instance, event);
}
