import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  provideRouter,
  Router,
  withComponentInputBinding,
  withInMemoryScrolling,
  withRouterConfig,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Reuses the prerendered DOM instead of re-creating it; clicks made before hydration are replayed.
    provideClientHydration(withEventReplay()),
    provideRouter(
      routes,
      // Route params (e.g. `:slug`) arrive as component inputs.
      withComponentInputBinding(),
      // Fragment links (`/#projetos`) scroll to the section, offset by the sticky header (see App).
      // Back/forward restores the previous scroll position.
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      // Clicking the same section link again scrolls to it again.
      withRouterConfig({ onSameUrlNavigation: 'reload' }),
      // Cross-fades between pages via the View Transitions API; skipped for in-page anchor jumps.
      withViewTransitions({
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition }) => {
          const router = inject(Router);
          const target = router.currentNavigation()?.finalUrl;
          if (!target) {
            return;
          }
          const current = router.parseUrl(router.url);
          current.fragment = null;
          const next = router.parseUrl(router.serializeUrl(target));
          next.fragment = null;
          if (router.serializeUrl(current) === router.serializeUrl(next)) {
            transition.skipTransition();
          }
        },
      }),
    ),
  ],
};
