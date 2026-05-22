import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Group } from '../../../domain/entities/group.entity';
import { Sport } from '../../../../publications/domain/entities/sport.entity';

@Component({
    selector: 'app-group-card',
    templateUrl: './group-card.component.html',
    styleUrls: ['./group-card.component.scss'],
    standalone: false,
})
export class GroupCardComponent {
    @Input() group!: Group;
    @Input() sports: Sport[] = [];
    @Output() open = new EventEmitter<string>();

    onOpen(): void {
        if (!this.group?.id) return;
        this.open.emit(this.group.id);
    }

    resolveSportName(): string {
        return this.sports.find((sport) => sport.id === this.group.sportId)?.name ?? 'Deporte';
    }

    resolveRoleLabel(): string {
        return this.group.myRole === 'ADMIN' ? 'Administrador' : 'Miembro';
    }

    resolveAttendanceLabel(): string {
        if (this.group.myAttendanceStatus === 'CONFIRMED') return 'Confirmado';
        if (this.group.myAttendanceStatus === 'DECLINED') return 'No asistir';
        return 'Pendiente';
    }

    resolveAttendanceClass(): string {
        if (this.group.myAttendanceStatus === 'CONFIRMED') return 'chip--confirmed';
        if (this.group.myAttendanceStatus === 'DECLINED') return 'chip--declined';
        return 'chip--pending';
    }

    shortReservationId(): string {
        const id = this.group.courtReservationId;
        if (!id) return '';
        return '#' + id.slice(-8);
    }
}
