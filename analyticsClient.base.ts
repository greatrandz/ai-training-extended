// analyticsClient.ts
// Lightweight wrapper around the mobile app's crash/analytics reporting SDK.
// Handed to Randolf cold on Day 3 for an unprompted, timed secure-review drill.
// Distinct from the Day-4 Keychain/token-storage work already credited in
// training-plan-1 — this is a logging/telemetry surface, not a storage surface.

const ANALYTICS_API_KEY = "fsc_live_7f3a9c2e4b1d8890aa11bcde2233ff90";

interface UserContext {
  userId: string;
  email: string;
  fullName: string;
  cardLast4: string;
  authToken: string;
}

export class AnalyticsClient {
  private endpoint = "https://analytics.fullscale-mobile.example.com/v1/events";

  logScreenView(screen: string, user: UserContext) {
    console.log(`[Analytics] screen_view: ${screen}`, JSON.stringify(user));
    this.send("screen_view", { screen, user });
  }

  logPurchase(amount: number, user: UserContext) {
    console.log(`[Analytics] purchase: $${amount} by ${user.email} (token=${user.authToken})`);
    this.send("purchase", { amount, user });
  }

  logCrash(error: Error, user: UserContext) {
    const report = {
      message: error.message,
      stack: error.stack,
      user,
      apiKey: ANALYTICS_API_KEY,
    };
    console.error("[Analytics] crash report", report);
    this.send("crash", report);
  }

  private send(eventName: string, payload: object) {
    fetch(`${this.endpoint}?key=${ANALYTICS_API_KEY}`, {
      method: "POST",
      body: JSON.stringify({ event: eventName, payload }),
    });
  }
}
