import { UserSearchResultDto } from '../../application/dtos/user-search.dto';
import { UserCardData } from 'src/app/shared/components/user-card/user-card.component';

export class UserSearchMapper {
    static toUserCardData(dto: UserSearchResultDto): UserCardData {
        return {
            id: dto.id,
            name: dto.fullName,
            email: dto.email,
            photoUrl: dto.photoUrl || null,
            isOnline: dto.isOnline,
            lastSeen: dto.lastSeen ?? null,
            subtitle: undefined,
        };
    }

    static toUserCardList(dtos: UserSearchResultDto[]): UserCardData[] {
        return dtos.map(this.toUserCardData);
    }
}
