import { Component } from '@angular/core';

/**
 * TabsLayout — Main layout with Bottom Tab Bar.
 * Wraps all authenticated views. The tab bar persists
 * across internal navigation within each tab.
 */
@Component({
    selector: 'app-main-tabs',
    templateUrl: './main-tabs.component.html',
    styleUrls: ['./main-tabs.component.scss'],
    standalone: false,
})
export class MainTabsComponent { }
