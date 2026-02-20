import { Group } from "domain/entities/Group";
import { GroupRepository } from "domain/repositories/GroupRepository";

export class InMemoryGroupRepository implements GroupRepository {
  private readonly groups = new Map<string, Group>();

  async save(group: Group): Promise<void> {
    this.groups.set(group.id, group);
  }

  async update(group: Group): Promise<void> {
    this.groups.set(group.id, group);
  }

  async findById(id: string): Promise<Group | null> {
    return this.groups.get(id) ?? null;
  }

  async findByIds(ids: string[]): Promise<Group[]> {
    return ids
      .map((id) => this.groups.get(id))
      .filter((group): group is Group => Boolean(group));
  }
}
