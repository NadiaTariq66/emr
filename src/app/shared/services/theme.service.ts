// src/app/services/theme.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  constructor() {}
  injectClientThemeVariables(data: any) {
    const root = document.querySelector('.ui-client-theme') as HTMLElement;
    if (!root) return;
    for (const key in data) {
      if (['id', 'default_theme_settings','--updated','--practice-id'].includes(key)) {
        continue;
      }
      if (data[key]) {
        const cssVarName = '--' + key.replace(/_/g, '-');
        root.style.setProperty(cssVarName, data[key]);
      }
    }
  }
  
}
