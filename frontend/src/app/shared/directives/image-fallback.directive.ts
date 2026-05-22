import {
  AfterViewInit,
  Directive,
  DoCheck,
  ElementRef,
  HostListener,
  Input,
  OnDestroy,
  Renderer2,
} from '@angular/core';

const DEFAULT_LIGHT_IMAGE_FALLBACK = 'assets/images/default-image-light.svg';
const DEFAULT_DARK_IMAGE_FALLBACK = 'assets/images/default-image-dark.svg';

@Directive({
  selector: 'img[appImageFallback]',
  standalone: false,
})
export class ImageFallbackDirective implements AfterViewInit, DoCheck, OnDestroy {
  @Input() appImageFallback: string | null | undefined;

  private hasAppliedFallback = false;
  private lastSeenSrc: string | null = null;
  private readonly themeObserver: MutationObserver | null;

  constructor(
    private readonly elementRef: ElementRef<HTMLImageElement>,
    private readonly renderer: Renderer2,
  ) {
    this.themeObserver = typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(() => this.refreshThemeFallback());
  }

  ngAfterViewInit(): void {
    this.themeObserver?.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    });
    queueMicrotask(() => this.ensureFallbackForEmptySource());
  }

  ngOnDestroy(): void {
    this.themeObserver?.disconnect();
  }

  ngDoCheck(): void {
    const currentSrc = this.currentSource();

    if (currentSrc !== this.lastSeenSrc) {
      this.lastSeenSrc = currentSrc;
      this.hasAppliedFallback = currentSrc === this.fallbackSource();

      if (!this.hasAppliedFallback) {
        this.renderer.removeClass(this.elementRef.nativeElement, 'app-image-fallback-active');
      }
    }

    this.ensureFallbackForEmptySource();
  }

  @HostListener('error')
  onImageError(): void {
    this.applyFallback();
  }

  private ensureFallbackForEmptySource(): void {
    if (!this.currentSource()) {
      this.applyFallback();
    }
  }

  private applyFallback(): void {
    const fallback = this.fallbackSource();

    if (!fallback || this.hasAppliedFallback) {
      return;
    }

    this.hasAppliedFallback = true;
    this.lastSeenSrc = fallback;
    this.renderer.addClass(this.elementRef.nativeElement, 'app-image-fallback-active');
    this.renderer.setAttribute(this.elementRef.nativeElement, 'src', fallback);
  }

  private currentSource(): string {
    return (this.elementRef.nativeElement.getAttribute('src') ?? '').trim();
  }

  private fallbackSource(): string {
    const explicitFallback = (this.appImageFallback ?? '').trim();

    if (explicitFallback) {
      return explicitFallback;
    }

    return document.body.classList.contains('dark')
      ? DEFAULT_DARK_IMAGE_FALLBACK
      : DEFAULT_LIGHT_IMAGE_FALLBACK;
  }

  private refreshThemeFallback(): void {
    if (!this.hasAppliedFallback || (this.appImageFallback ?? '').trim()) {
      return;
    }

    const fallback = this.fallbackSource();
    this.lastSeenSrc = fallback;
    this.renderer.addClass(this.elementRef.nativeElement, 'app-image-fallback-active');
    this.renderer.setAttribute(this.elementRef.nativeElement, 'src', fallback);
  }
}
