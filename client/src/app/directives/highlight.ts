import { Directive, ElementRef, HostBinding, HostListener, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlight]'
})
export class Highlight {
  @HostBinding('style.boxShadow') shadow = '0 0 10px gray';

  constructor(private ele: ElementRef, private renderer: Renderer2) {
    this.renderer.setStyle(this.ele.nativeElement, 'background-color', 'yellow');
  }

  @HostListener('mouseenter') onMouseEnter() {
    this.renderer.addClass(this.ele.nativeElement, 'active');
    this.renderer.setStyle(this.ele.nativeElement, 'transform', 'scale(1.05)');
  }

  @HostListener('mouseleave') onMouseLeave() {
    this.renderer.removeClass(this.ele.nativeElement, 'active');
    this.renderer.setStyle(this.ele.nativeElement, 'transform', 'scale(1)');
  }
}
