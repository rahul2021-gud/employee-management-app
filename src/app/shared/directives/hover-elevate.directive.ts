import { Directive, ElementRef, HostListener, Input, Renderer2, inject } from '@angular/core';

@Directive({
  selector: '[appHoverElevate]',
  standalone: true,
})
export class HoverElevateDirective {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);

  @Input() elevateShadow = '0 10px 25px -5px rgba(99, 102, 241, 0.15), 0 8px 10px -6px rgba(99, 102, 241, 0.1)';
  @Input() translateY = '-3px';

  constructor() {
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)');
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.renderer.setStyle(this.el.nativeElement, 'transform', `translateY(${this.translateY})`);
    this.renderer.setStyle(this.el.nativeElement, 'box-shadow', this.elevateShadow);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'translateY(0)');
    this.renderer.setStyle(this.el.nativeElement, 'box-shadow', 'none');
  }
}
