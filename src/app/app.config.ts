import {
  ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import {
  provideLucideIcons,
  LucideArrowLeft,
  LucideArrowRight,
  LucideCheck,
  LucideChevronDown,
  LucideCircle,
  LucideCircleCheck,
  LucideCompass,
  LucideEye,
  LucideEyeOff,
  LucideHistory,
  LucideHouse,
  LucideLogOut,
  LucidePackage,
  LucidePencil,
  LucidePlane,
  LucidePlus,
  LucideReceipt,
  LucideTriangleAlert,
  LucideUser,
  LucideWallet,
  LucideX
} from '@lucide/angular';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { AuthService } from './core/auth/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),

    // Antes de mostrar qualquer tela, tenta recuperar a sessão pelo cookie de refresh
    provideAppInitializer(() => inject(AuthService).restaurarSessao()),

    // Só os ícones listados entram no pacote final. Para usar um novo, importe-o aqui.
    provideLucideIcons(
      LucideArrowLeft,
      LucideArrowRight,
      LucideCheck,
      LucideChevronDown,
      LucideCircle,
      LucideCircleCheck,
      LucideCompass,
      LucideEye,
      LucideEyeOff,
      LucideHistory,
      LucideHouse,
      LucideLogOut,
      LucidePackage,
      LucidePencil,
      LucidePlane,
      LucidePlus,
      LucideReceipt,
      LucideTriangleAlert,
      LucideUser,
      LucideWallet,
      LucideX
    )
  ]
};
