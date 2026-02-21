import { Sport, SportIcon, createSport } from '../../domain/entities/sport.entity';
import { SportIconDto, SportResponseDto } from '../../application/dtos/sport.dto';

export class SportMapper {
  static toDomainSport(dto: SportResponseDto): Sport {
    return createSport({
      id: dto.id,
      name: dto.name,
      iconKey: dto.iconKey ?? dto.icon ?? '',
      isActive: dto.isActive,
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
    });
  }

  static toDomainIcon(dto: SportIconDto): SportIcon {
    return {
      key: dto.key,
      label: dto.label,
    };
  }
}
