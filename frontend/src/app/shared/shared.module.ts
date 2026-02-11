import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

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
    ],
    declarations: [
        // Add shared components, pipes, and directives here
    ],
})
export class SharedModule { }
