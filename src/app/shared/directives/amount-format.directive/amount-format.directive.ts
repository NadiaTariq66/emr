import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
  selector: '[amountFormat]'
})

export class AmountFormatDirective implements OnInit {

  @Input('amount') amount : any = 0;
  constructor(private element: ElementRef) { }
  ngOnInit(): void {
    this.formatElement();
  }

  ngOnChanges(changes){
    if(changes && changes.amount &&  changes.amount.currentValue!=changes.amount.previousValue){
      this.formatElement();
    }
  }

  formatElement(){
    if(this.amount && this.amount.toString().indexOf(',')>-1){
      this.amount = this.amount.toString().replace(/,/g, '');
    }
    if(this.amount && this.amount<0){
      this.element.nativeElement.innerHTML = '$('+ -(parseFloat(this.amount.toString()).toFixed(2)) +')'; // show negative amount in brackets
    }
    else if(this.amount && this.amount.toString() != "NaN"){
      this.element.nativeElement.innerHTML = '$'+ (parseFloat(this.amount.toString()).toFixed(2));
    }
    else{
      this.element.nativeElement.innerHTML = '$'+ (0.00);
    }
  }

}
