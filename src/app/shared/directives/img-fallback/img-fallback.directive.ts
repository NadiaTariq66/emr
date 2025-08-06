import { Directive, Input, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[ImgFallback]'
})
export class ImgFallbackDirective {

  @Input("is_first") is_first: boolean = true;
  @Input("ImgFallback1") ImgFallback1: string = "";
  @Input("ImgFallback2") ImgFallback2: string = "";
  constructor(private eRef: ElementRef) { }

  @HostListener('error')
  loadFalbackOnError(){
    const element: HTMLImageElement = <HTMLImageElement>this.eRef.nativeElement;
    element.src = this.is_first ? this.ImgFallback1 : this.ImgFallback2; 
  }

}
