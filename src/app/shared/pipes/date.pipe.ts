import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';

@Pipe({name: '_Date'})
export class WraperDate extends DatePipe  implements PipeTransform {
   
    transform(value: any, format?: string, timezone?: string, locale?: string): any {
        var d = new Date(value)
        if(d instanceof Date && !isNaN(d.getTime())) // Check Date is Valid or not
           return super.transform(value, format,timezone,locale);
        else
           return "-";
      }

}