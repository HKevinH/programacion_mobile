export interface SportResponseDto {
  readonly id: string;
  readonly name: string;
  readonly iconKey?: string;
  readonly icon?: string;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface SportIconDto {
  readonly key: string;
  readonly label: string;
}

export interface ApiResponse<T> {
  readonly success: boolean;
  readonly data: T;
  readonly message?: string;
}
