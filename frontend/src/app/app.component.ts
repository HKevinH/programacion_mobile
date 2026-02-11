import { Component, OnInit } from '@angular/core';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(private readonly themeService: ThemeService) { }

  ngOnInit(): void {
    // Theme is auto-applied in ThemeService constructor,
    // but we inject it here to ensure it's instantiated at startup.
    console.log(`[App] Theme initialized: ${this.themeService.currentTheme}`);
  }
}
