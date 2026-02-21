import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
    selector: 'app-avatar',
    templateUrl: './avatar.component.html',
    styleUrls: ['./avatar.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class AvatarComponent {
    @Input() src: string | null | undefined;
    @Input() alt = 'Avatar';
    @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
    @Input() showOnlineStatus = false;
    @Input() isOnline = false;

    readonly defaultAvatar = 'assets/icon/default-avatar.png';

    onImageError(event: Event): void {
        (event.target as HTMLImageElement).src = this.defaultAvatar;
    }
}
