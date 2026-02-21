import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AttendanceStatus } from '../../../domain/entities/group.entity';

@Component({
    selector: 'app-attendance-status',
    templateUrl: './attendance-status.component.html',
    styleUrls: ['./attendance-status.component.scss'],
    standalone: false,
})
export class AttendanceStatusComponent {
    @Input() status: AttendanceStatus = 'PENDING';
    @Input() editable = false;
    @Output() statusChange = new EventEmitter<AttendanceStatus>();

    readonly options: AttendanceStatus[] = ['CONFIRMED', 'PENDING', 'DECLINED'];

    get color(): string {
        if (this.status === 'CONFIRMED') return 'success';
        if (this.status === 'DECLINED') return 'danger';
        return 'warning';
    }

    get statusLabel(): string {
        return this.resolveStatusLabel(this.status);
    }

    onSelectStatus(nextStatus: AttendanceStatus): void {
        if (!this.editable || this.status === nextStatus) return;
        this.statusChange.emit(nextStatus);
    }

    resolveStatusLabel(status: AttendanceStatus): string {
        if (status === 'CONFIRMED') return 'Confirmado';
        if (status === 'DECLINED') return 'No asistir';
        return 'Pendiente';
    }
}
