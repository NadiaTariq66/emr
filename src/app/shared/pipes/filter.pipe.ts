import { Pipe, PipeTransform } from '@angular/core';

@Pipe({name: 'Filter' , pure:true})
export class FilterPipe implements PipeTransform {
   
    filterArr = new Array();
    transform(listing, searchStr : string , params){
        if (!listing) return [];
        if (!searchStr||searchStr==''||searchStr==null) return listing;
            //debugger
            for(var i =0 ; i<params.length;i++){
                

                if(listing.filter(e => (e[params[i]] && e[params[i]].toLowerCase().indexOf(searchStr.toLowerCase()) > -1)).length!=0){
                    break;
                }
            }
             if(i>=params.length){
                return [];
             }else{
                 return listing.filter(e => (e[params[i]] && e[params[i]].toLowerCase().indexOf(searchStr.toLowerCase()) > -1));

             }
    }
}