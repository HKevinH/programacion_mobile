import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CourtFormComponent } from './court-form/court-form.component';
import { StarRatingComponent } from './star-rating/star-rating.component';
import { SharedModule } from '../../../../shared/shared.module';

@NgModule({
  declarations: [CourtFormComponent, StarRatingComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    SharedModule
  ],
  exports: [CourtFormComponent, StarRatingComponent]
})
export class CourtComponentsModule {}
