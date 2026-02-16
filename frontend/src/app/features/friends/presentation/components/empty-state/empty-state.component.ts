import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

/**
 * EmptyStateComponent — Reusable presentation component.
 * Displays an empty state with icon, title, and description.
 */
@Component({
    selector: 'app-empty-state',
    template: `
        <div class="empty-state">
            <ion-icon [name]="icon" class="empty-icon"></ion-icon>
            <h3 class="empty-title">{{ title }}</h3>
            <p class="empty-description">{{ description }}</p>
            <ion-button
                *ngIf="showAction"
                expand="block"
                class="action-button"
                (click)="actionClick.emit()"
            >
                {{ actionText }}
            </ion-button>
            <ng-content></ng-content>
        </div>
    `,
    styles: [`
        .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 48px 24px;
            text-align: center;
        }

        .empty-icon {
            font-size: 64px;
            color: var(--ion-color-medium);
            margin-bottom: 16px;
        }

        .empty-title {
            font-size: 18px;
            font-weight: 600;
            color: var(--ion-text-color);
            margin: 0 0 8px 0;
        }

        .empty-description {
            font-size: 14px;
            color: var(--ion-color-medium);
            margin: 0 0 16px 0;
            max-width: 280px;
        }

        .action-button {
            margin-top: 8px;
            max-width: 200px;
        }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false,
})
export class EmptyStateComponent {
    @Input() icon = 'people-outline';
    @Input() title = 'No hay datos';
    @Input() description = '';
    @Input() showAction = false;
    @Input() actionText = 'Acción';
    @Output() actionClick = new EventEmitter<void>();
}
