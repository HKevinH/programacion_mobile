import { Community } from "../entities/Community";

export interface CommunityRepository {
  save(community: Community): Promise<void>;
  findById(id: string): Promise<Community | null>;
  findAll(): Promise<Community[]>;
  search(query: string): Promise<Community[]>;
}
