import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

@Pipe({
  name: 'minusSignToParens'
})
export class MinusSignToParens implements PipeTransform {
  constructor(private currencyPipe: CurrencyPipe) {}

  transform(value: any, currencyCode: string = 'USD', display: string | boolean = 'symbol', digitsInfo?: string): any {
    let val = typeof value === 'string' ? value : value.toString();
    if (val.charAt(0) === '(') {
      return `$(${val.substring(1)}`;
    }
    return this.currencyPipe.transform(value, currencyCode, display, digitsInfo);
  }
}
