import { Group } from "domain/entities/Group";

export interface GroupRepository {
  save(group: Group): Promise<void>;
  update(group: Group): Promise<void>;
  findById(id: string): Promise<Group | null>;
  findByIds(ids: string[]): Promise<Group[]>;
}
