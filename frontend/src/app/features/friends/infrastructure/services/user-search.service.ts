import { Injectable } from '@angular/core';
import { ApiService } from '../../../../core/services/api.service';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiDataResponse, UserSearchResultDto } from '../../application/dtos/user-search.dto';

@Injectable({ providedIn: 'root' })
export class UserSearchService {
    constructor(private readonly api: ApiService) {}

    searchUsers(query: string): Observable<UserSearchResultDto[]> {
        return this.api.get<ApiDataResponse<UserSearchResultDto[]>>(`/users/search?q=${encodeURIComponent(query)}`)
            .pipe(
                map(res => res.data),
                tap(res => console.log('Received search results:', res))
            );
    }
}
