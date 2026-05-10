import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';
import { GetSportsUseCase } from '../../../../publications/application/use-cases/get-sports.use-case';
import { GroupState } from '../../state/group.state';
import { take } from 'rxjs';

@Component({
  selector: 'app-create-group-modal',
  templateUrl: './create-group-modal.component.html',
  styleUrls: ['./create-group-modal.component.scss'],
  standalone: false,
})
export class CreateGroupModalComponent implements OnInit {
  createForm!: FormGroup;
  sports$ = this.getSportsUseCase.execute();
  loading = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly modalCtrl: ModalController,
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly groupState: GroupState
  ) {}

  ngOnInit(): void {
    this.createForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
      description: [''],
      sportId: ['', [Validators.required]],
      eventDateTime: [new Date().toISOString(), [Validators.required]],
    });
  }

  dismiss() {
    this.modalCtrl.dismiss();
  }

  createGroup(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { name, description, sportId, eventDateTime } = this.createForm.value;
    this.groupState
      .createGroup({
        name,
        description: description?.trim() || undefined,
        sportId,
        eventDateTime: new Date(eventDateTime).toISOString(),
      })
      .pipe(take(1))
      .subscribe({
        next: (group) => {
          this.loading = false;
          this.modalCtrl.dismiss(group);
        },
        error: (err) => {
          this.loading = false;
          console.error('Error creating group', err);
        },
      });
  }
}
