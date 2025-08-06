import { Directive, HostListener, ElementRef, Input, Output, EventEmitter } from '@angular/core';

@Directive({
  selector: '[LoadOnScroll]'
})
export class LoadOnScrollDirective {

  constructor(private el: ElementRef) { }

  private page=1;
  private lastScrollPosition=0;
  @Input('LoadOnScroll') plan_pages = 0;
  @Output() scrolled = new EventEmitter();
   
  @HostListener('scroll', ['$event']) 
  onScroll(event) {

    if(this.isScrollingDownwards())
    {
      if (this.bottomReached() && (this.plan_pages > 0 ? this.plan_pages >= this.page : true )) {
        // this.el.nativeElement.scroll({
        //      behavior: 'smooth',
        //      left: 0,
        //      top: 0
        // });
        this.page++;
        this.scrolled.emit({page:this.page});
      }
    }

    this.lastScrollPosition = this.el.nativeElement.scrollTop;
  }

  bottomReached(): boolean {

    var winheight = this.el.nativeElement.clientHeight;
    var docheight = this.el.nativeElement.scrollHeight;
    var scrollTop = this.el.nativeElement.scrollTop
    var trackLength = docheight - winheight
    var pctScrolled = Math.floor(scrollTop/trackLength * 100) // gets percentage scrolled
    return (pctScrolled >= 90 );
  }

  isScrollingDownwards() {
    return this.el.nativeElement.scrollTop > this.lastScrollPosition ;
  }

}
