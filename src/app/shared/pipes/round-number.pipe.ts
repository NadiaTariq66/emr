import { Pipe, PipeTransform } from '@angular/core';

@Pipe({name: 'RoundNumber'})
export class RoundNumberPipe implements PipeTransform {
    transform(value: any, args = 2): any {
        if(value){
            return typeof value =='string'?parseFloat(value).toFixed(2):value.toFixed(args);
        }else{
            let val : Number = 0;
            return val.toFixed(args);
        }
    }
}