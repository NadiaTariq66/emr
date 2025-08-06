import { Pipe, PipeTransform } from '@angular/core';

@Pipe({name: 'RemoveUnderscoreMakeCapitals'})
export class RemoveUnderscoreMakeCapitalsPipe implements PipeTransform {
   
    transform(value:string , allFirstCapitals= false) {
        if(value){
            value = value.replace(new RegExp('_', 'g'),' ');
            if(!allFirstCapitals){
                return value.charAt(0).toUpperCase() + value.slice(1);
            }else{
                const words = value.split(" ");
                let allFirstCapitalsString = words.map((word) => { 
                    if(word && word[0]){
                        return word[0].toUpperCase() + word.substring(1); 
                    }
                }).join(" ");
                return allFirstCapitalsString;
            }
        }else{
            return "";
        }
    }

}