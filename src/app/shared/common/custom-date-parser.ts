import { NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { Injectable } from '@angular/core';

@Injectable()
export class NgbDateCustomParserFormatter extends NgbDateParserFormatter {
  parse(value: string): NgbDateStruct {
    if (value) {
        if(value.indexOf('-')>-1){

            const dateSplit = value.trim().split('-');
          

            if (dateSplit.length === 1 && this.isNumber(dateSplit[0])) {
              return {year: this.toInteger(dateSplit[0]), month: null, day: null};
            } else if (dateSplit.length === 2 && this.isNumber(dateSplit[0]) && this.isNumber(dateSplit[1])) {
              return {year: this.toInteger(dateSplit[0]), month: this.toInteger(dateSplit[1]), day: null};
            } else if (dateSplit.length === 3 && this.isNumber(dateSplit[0]) && this.isNumber(dateSplit[1]) && this.isNumber(dateSplit[2])) {

              return {year: this.toInteger(dateSplit[0]), month: this.toInteger(dateSplit[1]), day: this.toInteger(dateSplit[2])};
            }

        }
        else if(value.indexOf('/')>-1){
            const dateParts = value.trim().split('/');
            if (dateParts.length === 1 && this.isNumber(dateParts[0])) {
              return {month: this.toInteger(dateParts[0]), day: null, year: null};
            } else if (dateParts.length === 2 && this.isNumber(dateParts[0]) && this.isNumber(dateParts[1])) {
              return {month: this.toInteger(dateParts[0]), day: this.toInteger(dateParts[1]), year: null};
            } else if (dateParts.length === 3 && this.isNumber(dateParts[0]) && this.isNumber(dateParts[1]) && this.isNumber(dateParts[2])) {
              return {month: this.toInteger(dateParts[0]), day: this.toInteger(dateParts[1]), year: this.toInteger(dateParts[2])};
            }
        }
     
    }
    return null;
  }

  format(date: NgbDateStruct): string {
         return date ?  (this.isNumber(date.month) ? this.padNumber(date.month) : '') + "/" + (this.isNumber(date.day) ? this.padNumber(date.day) : '') + "/" + date.year :'';
  }
  toInteger(value: any): number {
    return parseInt(`${value}`, 10);
  }
  isNumber(value: any): value is number {
    return !isNaN(this.toInteger(value));
  }
  padNumber(value) {
    if (this.isNumber(value)) {
        return `0${value}`.slice(-2);
    }
    else {
        return '';
    }
  }
}