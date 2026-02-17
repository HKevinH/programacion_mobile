import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

/**
 * EmptyStateComponent — Reusable presentation component.
 * Displays an empty state with icon, title, and description.
 */
@Component({
    selector: 'app-empty-state',
    templateUrl: './empty-state.component.html',
    styleUrls: ['./empty-state.component.scss'],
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
