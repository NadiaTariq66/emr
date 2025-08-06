import { Directive, Input, ElementRef, OnInit } from '@angular/core';

@Directive({
  selector: '[fullNameDirective]'
})
export class fullNameDirective implements OnInit  {

  @Input("fullName") fullName: string = '';
  constructor(private eRef: ElementRef) { }

  ngOnInit(): void {
    this.formatElement();
  }

  ngOnChanges(changes){
    if(changes && changes.fullName &&  changes.fullName.currentValue!=changes.fullName.previousValue){
      this.formatElement();
    }
  }
  formatElement(){
    if(this.fullName){
      this.eRef.nativeElement.innerHTML=this.fullName;
    }
  }
}