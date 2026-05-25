import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ThemeService } from 'src/app/core/services/theme.service';

type OopsType = '404' | 'offline' | 'app-error';
interface OopsLink {
  label: string;
  route: string;
}

@Component({
  selector: 'app-oops-page',
  templateUrl: './oops-page.component.html',
  styleUrls: ['./oops-page.component.scss'],
  standalone: false,
})
export class OopsPageComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();
  type: OopsType = '404';
  isDarkMode = false;
  debugMessage: string | null = null;
  readonly helpfulLinks: OopsLink[] = [
    { label: 'Inicio', route: '/home' },
    { label: 'Buscar', route: '/home/publications' },
    { label: 'Ayuda', route: '/home/profile' },
    { label: 'Explorar canchas', route: '/home/publications' },
    { label: 'Organizar grupos', route: '/home/groups' },
    { label: 'Confianza y seguridad', route: '/home/friends' },
    { label: 'Mapa del sitio', route: '/home/chats' },
  ];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly themeService: ThemeService,
  ) {
    const routeType = this.route.snapshot.queryParamMap.get('type');
    if (routeType === 'offline' || routeType === 'app-error' || routeType === '404') {
      this.type = routeType;
    }

    this.debugMessage = this.route.snapshot.queryParamMap.get('message');

    this.themeService.theme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((mode) => {
        this.isDarkMode = mode === 'dark';
      });
  }

  get gifSrc(): string {
    return this.isDarkMode ? '/assets/404-dark.gif' : '/assets/404.gif';
  }

  get title(): string {
    if (this.type === 'offline') return 'No podemos conectarnos en este momento.';
    if (this.type === 'app-error') return 'Se produjo un error inesperado en la aplicacion.';
    return 'No podemos encontrar la pagina que estas buscando.';
  }

  get subtitle(): string {
    if (this.type === 'offline') {
      return 'Parece que no tienes internet. Verifica tu conexion e intenta nuevamente.';
    }
    if (this.type === 'app-error') {
      return 'Ocurrio un problema inesperado. Puedes volver al inicio o intentar de nuevo.';
    }
    return 'La ruta no existe o ya no esta disponible.';
  }

  get codeLabel(): string {
    if (this.type === 'offline') return 'Codigo de error: RED';
    if (this.type === 'app-error') return 'Codigo de error: APP';
    return 'Codigo de error: 404';
  }

  get linksTitle(): string {
    if (this.type === '404') return 'Aqui tienes algunos enlaces utiles:';
    return 'Tambien puedes ir a:';
  }

  retry(): void {
    if (this.type === 'offline' && !navigator.onLine) return;
    void this.router.navigateByUrl('/home');
  }

  onGifError(event: Event): void {
    const target = event.target as HTMLImageElement | null;
    if (!target) return;
    target.src = '/assets/404.gif';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
