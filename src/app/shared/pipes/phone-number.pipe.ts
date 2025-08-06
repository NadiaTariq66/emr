import { Pipe, PipeTransform } from '@angular/core';

@Pipe({name: 'PhoneNumber'})
export class PhoneNumberPipe implements PipeTransform {
   
    transform(value:String , args?:any) {
        if(value){
            value = "("+value.substring(0,3)+")"+" "+value.substring(3,6)+"-"+value.substring(6,12);
            return value;
        }else{
            return "";
        }
    }

}