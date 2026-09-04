// analyticsClient.ts
// Lightweight wrapper around the mobile app's crash/analytics reporting SDK.

interface UserContext {
  userId: string;
  email: string;
  fullName: string;
  cardLast4: string;
  authToken: string;
}

// FIX: Only include the minimum user information needed
// for analytics and crash investigation.
interface AnalyticsUserContext {
  userId: string;
}

interface AnalyticsClientConfig {
  apiKey: string;
}

export class AnalyticsClient {
  private endpoint =
    "https://analytics.fullscale-mobile.example.com/v1/events";

  private apiKey: string;

  constructor(config: AnalyticsClientConfig) {
    // FIX: Do not hardcode the API key directly in the source code.
    this.apiKey = config.apiKey;
  }

  logScreenView(screen: string, user: UserContext): void {
    // FIX: Do not log the complete user object.
    // Avoid logging PII, card data, or authentication tokens.
    console.log(`[Analytics] screen_view: ${screen}`);

    this.send("screen_view", {
      screen,
      user: this.createSafeUserContext(user),
    });
  }

  logPurchase(amount: number, user: UserContext): void {
    // FIX: Validate input before reporting the event.
    if (!Number.isFinite(amount) || amount < 0) {
      console.error("[Analytics] Invalid purchase amount.");
      return;
    }

    // FIX: Do not log email addresses or authentication tokens.
    console.log(`[Analytics] purchase: $${amount}`);

    this.send("purchase", {
      amount,
      user: this.createSafeUserContext(user),
    });
  }

  logCrash(error: Error, user: UserContext): void {
    const report = {
      message: error.message,

      // FIX: Send only the minimum user context required.
      user: this.createSafeUserContext(user),

      // Note:
      // The API key and authentication token are intentionally excluded.
    };

    // FIX: Do not log the complete sensitive user object.
    console.error("[Analytics] crash report", {
      message: report.message,
      userId: report.user.userId,
    });

    this.send("crash", report);
  }

  // FIX: Create a minimal telemetry-safe user object.
  private createSafeUserContext(
    user: UserContext
  ): AnalyticsUserContext {
    return {
      userId: user.userId,
    };
  }

  private async send(
    eventName: string,
    payload: object
  ): Promise<void> {
    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",

          // FIX: Do not put credentials in the URL.
          // The actual header format should match the analytics API.
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          event: eventName,
          payload,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Analytics request failed with status ${response.status}.`
        );
      }
    } catch (error) {
      // FIX: Do not expose sensitive payloads or credentials in the error log.
      console.error(
        "[Analytics] Failed to send telemetry:",
        error instanceof Error
          ? error.message
          : "Unknown error"
      );
    }
  }
}