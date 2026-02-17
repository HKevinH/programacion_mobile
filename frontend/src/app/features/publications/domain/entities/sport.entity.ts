export interface Sport {
  readonly id: string;
  readonly name: string;
  readonly iconKey: string;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface SportIcon {
  readonly key: string;
  readonly label: string;
}

export function createSport(data: Partial<Sport> & Pick<Sport, "id" | "name" | "iconKey">): Sport {
  return {
    id: data.id,
    name: data.name,
    iconKey: data.iconKey,
    isActive: data.isActive ?? true,
    createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
    updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
  };
}
