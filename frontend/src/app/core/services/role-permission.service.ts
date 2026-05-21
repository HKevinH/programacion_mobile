import { Injectable } from "@angular/core";
import { UserRole } from "../../features/auth/domain/entities/user.entity";

export interface AppTabConfig {
  tab: string;
  icon: string;
  label: string;
}

@Injectable({ providedIn: "root" })
export class RolePermissionService {
  private readonly athleteTabs: AppTabConfig[] = [
    { tab: "feed", icon: "newspaper-outline", label: "Muro" },
    { tab: "communities", icon: "people-outline", label: "Comunidad" },
    { tab: "chats", icon: "chatbubbles-outline", label: "Chats" },
    { tab: "publications", icon: "compass-outline", label: "Descubrir" },
    { tab: "friends", icon: "heart-outline", label: "Amigos" },
    // { tab: "profile", icon: "person-outline", label: "Perfil" },
  ];

  private readonly landlordTabs: AppTabConfig[] = [
    { tab: "feed", icon: "newspaper-outline", label: "Muro" },
    { tab: "communities", icon: "people-outline", label: "Comunidad" },
    { tab: "chats", icon: "chatbubbles-outline", label: "Chats" },
    { tab: "publications", icon: "compass-outline", label: "Descubrir" },
    { tab: "friends", icon: "heart-outline", label: "Amigos" },
  ];

  getTabsForRole(role: UserRole | null | undefined): AppTabConfig[] {
    if (role === "court_landlord") {
      return this.landlordTabs;
    }
    return this.athleteTabs;
  }

  canSeeLandlordFab(role: UserRole | null | undefined): boolean {
    return role === "court_landlord";
  }

  canSeeAthleteReservationsFab(role: UserRole | null | undefined): boolean {
    return role === "athlete";
  }

  canSeeAdminSportFab(role: UserRole | null | undefined): boolean {
    return role === "admin";
  }
}
