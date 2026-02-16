import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { UserCardComponent } from './components/user-card/user-card.component';

/**
 * SharedModule — shared components, directives, and pipes.
 * Import this in any feature module that needs common UI elements.
 * NEVER import services here (those go in CoreModule).
 */
@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        IonicModule,
    ],
    exports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        IonicModule,
        UserCardComponent,
    ],
    declarations: [
        // Add shared components, pipes, and directives here
        UserCardComponent,
    ],
})
export class SharedModule { }
