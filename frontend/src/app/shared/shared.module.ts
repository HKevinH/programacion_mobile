import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { UserCardComponent } from './components/user-card/user-card.component';
import { AvatarComponent } from './components/avatar/avatar.component';
import { MainHeaderComponent } from './components/main-header/main-header.component';
import { AppShellModalComponent } from './components/app-shell-modal/app-shell-modal.component';
import { SportMultiSelectComponent } from '../features/publications/presentation/components/sport-multi-select/sport-multi-select.component';
import { ServiceMultiSelectComponent } from '../features/publications/presentation/components/service-multi-select/service-multi-select.component';
import { MapPickerComponent } from '../features/publications/presentation/components/map-picker/map-picker.component';
import { ColombianCurrencyPipe } from './pipes/colombian-currency.pipe';
import { ImageFallbackDirective } from './directives/image-fallback.directive';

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
        ColombianCurrencyPipe
    ],
    exports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        IonicModule,
        UserCardComponent,
        AvatarComponent,
        MainHeaderComponent,
        AppShellModalComponent,
        SportMultiSelectComponent,
        ServiceMultiSelectComponent,
        MapPickerComponent,
        ColombianCurrencyPipe,
        ImageFallbackDirective
    ],
    declarations: [
        // Add shared components, pipes, and directives here
        UserCardComponent,
        AvatarComponent,
        MainHeaderComponent,
        AppShellModalComponent,
        SportMultiSelectComponent,
        ServiceMultiSelectComponent,
        MapPickerComponent,
        ImageFallbackDirective,
    ],
})
export class SharedModule { }
