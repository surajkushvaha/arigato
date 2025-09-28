import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { initTheme, toggleTheme, setPrimaryColor, ColorEnum, getCurrentColor } from 'styles-utility';
import { Tooltip, UiTooltipContent , UiTooltipTrigger,Button } from "ui";
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Tooltip, UiTooltipContent, UiTooltipTrigger, Button],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('showcase');
  constructor() {
    console.log('App component initialized');
    this.initTheme();
  }
  async initTheme() {
    console.log(getCurrentColor(), 'current color');
    // 1. Initialize theme system (production-safe)
    await initTheme({
      theme: 'light',                    // 'light' | 'dark'
      color: ColorEnum.Blue,            // Primary color palette
      detectSystemTheme: true,          // Auto-detect user preference
      preloadColors: true               // Prevent FOUC in production
    });
    // 2. Toggle between light/dark themes
    await toggleTheme();

    // 3. Change primary color palette
    await setPrimaryColor(ColorEnum.Purple);
    console.log(getCurrentColor(), 'current color after setPrimaryColor');

    // 4. Listen for color loading events (optional)
    window.addEventListener('colorsLoaded', (event:any) => {
      console.log(`${event.detail.totalColors} colors loaded!`);
    });

  }
}
