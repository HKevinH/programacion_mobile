import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthRoutingModule } from './auth-routing.module';

/**
 * AuthModule — Feature module.
 * Now only owns routing. Auth providers (repository, use cases, state, guards)
 * are registered in CoreModule as global singletons so AuthGuard
 * can protect routes outside this lazy-loaded module.
 */
@NgModule({
    imports: [
        CommonModule,
        AuthRoutingModule,
    ],
})
export class AuthModule { }
