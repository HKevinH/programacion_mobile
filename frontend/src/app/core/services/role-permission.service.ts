import { Injectable } from "@angular/core";
import { UserRole } from "../../features/auth/domain/entities/user.entity";

export interface AppTabConfig {
  tab: string;
  icon: string;
  label: string;
}

@Injectable({ providedIn: "root" })
export class RolePermissionService {
  private readonly baseTabs: AppTabConfig[] = [
    { tab: "chats", icon: "chatbubbles-outline", label: "Chats" },
    { tab: "groups", icon: "people-outline", label: "Grupos" },
    { tab: "publications", icon: "compass-outline", label: "Descubrir" },
    { tab: "profile", icon: "person-outline", label: "Perfil" },
  ];

  getTabsForRole(_role: UserRole | null | undefined): AppTabConfig[] {
    return this.baseTabs;
  }

  canSeeLandlordFab(role: UserRole | null | undefined): boolean {
    return role === "court_landlord";
  }
}
