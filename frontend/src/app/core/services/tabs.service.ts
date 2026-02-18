import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class TabsService {

    readonly _showTabs = signal(true);
    show() {
        this._showTabs.set(true);
    }

    hide() {
        this._showTabs.set(false);
    }

}