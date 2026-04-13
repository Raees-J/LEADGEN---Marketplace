import * as Sentry from '@sentry/node';

export class SentryService {
  private static initialized = false;

  static initialize(): void {
    if (this.initialized) {
      return;
    }

    const dsn = process.env.SENTRY_DSN;
    const environment = process.env.NODE_ENV || 'development';

    // Only initialize if DSN is provided
    if (!dsn) {
      console.log('Sentry DSN not provided, skipping initialization');
      return;
    }

    Sentry.init({
      dsn,
      environment,
      
      // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring.
      // We recommend adjusting this value in production
      tracesSampleRate: environment === 'production' ? 0.1 : 1.0,

      // Ignore common errors
      ignoreErrors: [
        'Non-Error exception captured',
        'Non-Error promise rejection captured',
      ],

      // Before send hook to filter sensitive data
      beforeSend(event, hint) {
        // Remove sensitive data from request
        if (event.request) {
          delete event.request.cookies;
          if (event.request.headers) {
            delete event.request.headers.authorization;
            delete event.request.headers.cookie;
          }
        }

        // Remove sensitive data from extra
        if (event.extra) {
          delete event.extra.password;
          delete event.extra.token;
          delete event.extra.apiKey;
        }

        return event;
      },
    });

    this.initialized = true;
    console.log(`Sentry initialized for ${environment} environment`);
  }

  static captureException(error: Error, context?: Record<string, any>): void {
    if (!this.initialized) {
      console.error('Sentry not initialized, logging error:', error);
      return;
    }

    Sentry.captureException(error, {
      extra: context,
    });
  }

  static captureMessage(message: string, level: Sentry.SeverityLevel = 'info', context?: Record<string, any>): void {
    if (!this.initialized) {
      console.log(`Sentry not initialized, logging message: ${message}`);
      return;
    }

    Sentry.captureMessage(message, {
      level,
      extra: context,
    });
  }

  static setUser(user: { id: string; email?: string; username?: string }): void {
    if (!this.initialized) {
      return;
    }

    Sentry.setUser(user);
  }

  static clearUser(): void {
    if (!this.initialized) {
      return;
    }

    Sentry.setUser(null);
  }

  static addBreadcrumb(breadcrumb: Sentry.Breadcrumb): void {
    if (!this.initialized) {
      return;
    }

    Sentry.addBreadcrumb(breadcrumb);
  }

  static async close(timeout = 2000): Promise<boolean> {
    if (!this.initialized) {
      return true;
    }

    return await Sentry.close(timeout);
  }
}
