import { Injectable } from "@angular/core";
import { CanActivate, Router, UrlTree } from "@angular/router";
import { Observable, map } from "rxjs";
import { AuthState } from "../../../auth/presentation/state/auth.state";

@Injectable({
  providedIn: "root",
})
export class LandlordGuard implements CanActivate {
  constructor(
    private readonly authState: AuthState,
    private readonly router: Router,
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    return this.authState.user$.pipe(
      map((user) => {
        if (user?.role === "court_landlord") {
          return true;
        }

        return this.router.createUrlTree(["/home/publications"]);
      }),
    );
  }
}
