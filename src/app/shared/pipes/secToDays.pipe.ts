import { Pipe, PipeTransform } from '@angular/core';
@Pipe({name: 'SecToDays' , pure:true})
export class SecToDaysPipe implements PipeTransform {
   
    transform(seconds){
        if(seconds){
            if(!isNaN(seconds)){
                let timeArr = [];
                timeArr['years'] = 0;
                timeArr['days'] = 0;
                timeArr['hours'] = 0;
                timeArr['minutes'] = 0;
                timeArr['seconds'] = 0;
                
                if(seconds >= 31556926){
                    timeArr["years"] = Math.floor(seconds/31556926);
                    seconds = (seconds % 31556926);
                }
                if(seconds >= 86400){
                timeArr["days"] = Math.floor(seconds/86400);
                seconds = (seconds%86400);
                }
                if(seconds >= 3600){
                timeArr["hours"] = Math.floor(seconds/3600);
                seconds = (seconds%3600);
                }
                if(seconds >= 60){
                timeArr["minutes"] = Math.floor(seconds/60);
                seconds = (seconds%60);
                }
                timeArr["seconds"] = Math.floor(seconds);
                let days = "";
                for(let key in timeArr){
                    if(timeArr[key]!=0){
                        days += timeArr[key] + ' ' + key+' ';

                    }

                }
                return days;
            }else{
                return "0";
            }
        }else{
            return "0 min"
        }
    }
}