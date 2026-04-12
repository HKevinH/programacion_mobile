
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { CoreModule } from './core/core.module';
import { MessageRepository } from './features/chats/domain/repositories/message.repository';
import { HttpMessageRepository } from './features/chats/infrastructure/repositories/http-message.repository';
import { OopsPageComponent } from './shared/pages/oops-page/oops-page.component';

@NgModule({
  declarations: [AppComponent, OopsPageComponent],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    CoreModule,
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: MessageRepository, useClass: HttpMessageRepository },
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
