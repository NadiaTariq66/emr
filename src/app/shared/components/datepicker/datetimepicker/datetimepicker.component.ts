

import { Component, OnInit, Input, OnDestroy, OnChanges, ViewChild, ElementRef,AfterContentChecked, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormControl, Validators, FormBuilder } from '@angular/forms';
import { NgbDate, NgbTimeStruct, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService } from 'src/app/shared/services';
import { Subscription } from 'rxjs';
import { DateTimeModel } from '../date-time.model';

@Component({
  selector: 'app-datetimepicker',
  templateUrl: './datetimepicker.component.html',
  styleUrls: ['./datetimepicker.component.css']
})
export class DatetimepickerComponent implements OnInit,OnChanges,OnDestroy {
  constructor(
    private shareData : ShareDataService,
    private detection: ChangeDetectorRef,
    private formBuilder : FormBuilder
  ) { }
  showDatePicker : boolean = false;
  @ViewChild("dpRef") private dpRef: ElementRef<any>;
  @Input('custom-class') customClass = '';
  @Input('label') label = 'Date Picker';
  @Input('formControlID') controlID : FormControl;
  @Input('formControlValue') controlValue : string = '';
  @Input('formSubmitted') formSubmitted : boolean = false;
  @Input('isRequired') isRequired : boolean = false;
  @Input('isTimePicker') isTimePicker : boolean = false;
  @Input('isMeridian') isMeridian : boolean = false;
  @Input('minDate') minDate : NgbDate = null;
  @Input('maxDate') maxDate : NgbDate = null;
  @Input('disabled') disabled : boolean = false;
  @Output('date_selected') date_selected = new EventEmitter<any>();
  @Input('hasMindate') hasMindate : boolean = false;
  @Input('fromAuditSearch') fromAuditSearch : boolean = false;
  private datetime: DateTimeModel = new DateTimeModel();
  timeModel : any = {hour:0,minute:0,second : 0};
  dateModel : NgbDateStruct = {year : 0,month : 0,day:0};
  datepickerCtrl = new FormControl(null);
  dateSubscription : Subscription;
  customPlaceholder='MM/DD/YYYY';
  @Input('date-time-format')inputDatetimeFormat = 'M/d/yyyy H:mm:ss';
  @ViewChild('timePicker') timePicker : ElementRef<any>;
  timeSubscription;
  dateTimeMask='';
  ngOnInit() {
    let date = new Date
    if(this.isTimePicker){
      this.customPlaceholder = 'MM/DD/YYYY HH:MM';
      this.dateTimeMask = '00/00/0000 00:00';
      if(this.isMeridian)
      {
        this.customPlaceholder = 'MM/DD/YYYY HH:MM AM/PM';
        this.TimeSubscription();
        //this.dateTimeMask = '00/00/0000 00:00 SS';
      }

    }else{
      this.customPlaceholder = 'MM/DD/YYYY';
      this.dateTimeMask = '00/00/0000';

    }
    this.initDateTime();
    // if(this.isRequired){
    //   this.datepickerCtrl.setValidators(Validators.required);
    // }
    // this.subscribeDateControl();
  }
  datepickerForm = this.formBuilder.group({
    dateString : ['',[]]
  })
  get form(){
    return this.datepickerForm.controls;
  }
  initDateTime(){
    let date = new Date();
    let year = date.getFullYear();
    let month = date.getMonth()+1;
    let day = date.getDate();
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let seconds = date.getSeconds();
   
    this.dateModel.year  = year;
    this.dateModel.month = month;
    this.dateModel.day = day;

    this.timeModel.hour = hours;
    this.timeModel.minute = minutes;
    this.timeModel.second = seconds;
    
  }
  getCurrentTime(){
    let date = new Date();
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let seconds = date.getSeconds();
    return {hour : hours,minute : minutes, second : seconds};
  }
  onTimeChange(evt){
    if(evt){
      if(this.form.dateString.value&& this.form.dateString.value!=''){
        let selectedTime = this.formatTimeToStr(evt);
        let dateArr = this.form.dateString.value.split(' ');
        this.form.dateString.setValue(dateArr[0] + ' ' + selectedTime);
        this.setControlIDVal();

      }
    }else{
      this.timeModel = this.getCurrentTime();
    }
  }
 
  convertToMeridianTime(timeString)
  {
    var H = + timeString.substr(0, 2);
    var h = (H % 12) || 12;
    var hr = h + '';
    if(h < 10)
       hr = '0'+ h;
    var ampm = H >=12 ? "PM" : "AM";

    return (hr + timeString.substr(2, 3) +' '+ ampm);
  }

  count = 0;
  TimeSubscription(){
    this.timeSubscription = this.form.dateString.valueChanges.subscribe(change=>{

      console.log(change);
      // if(change && this.count <= 5){
      //   this.count++;
      //   var temp = this.convertToMeridianTime(change.split(' ')[1]);
      //   this.form.dateString.setValue(change.split(' ')[0]+' '+temp,{emitEvent: false});
      // }
      // else
      //   this.count=0;
      
    });
  }

  setControlIDVal(){
    if(this.form.dateString.value!='' && this.dateModel && this.timeModel){
    
      // let patchDate = this.dateModel.year + '-' + this.dateModel.month + '-' + this.dateModel.day+' '+
      //                 this.timeModel.hour + ':' + this.timeModel.minute;

      let patchDate = this.formatDateToYMD(this.dateModel) + ' ' + this.formatTimeToStr(this.timeModel);
      
      // if(this.isMeridian)
      //    patchDate += ' ' + this.convertToMeridianTime(this.formatTimeToStr(this.timeModel));
      // else
      //    patchDate += ' ' + this.formatTimeToStr(this.timeModel);
      
      this.controlID.setValue(patchDate);
    }
  }

  datePickerChange($event)
  {
    var ff = this;
    console.log($event);
  }

  // ngAfterContentChecked(){
  //   this.detection.detectChanges();
  // }
  // ngDoCheck(){
  // }
  ngOnChanges(changes){
    if(changes && changes.disabled){
      if(changes.disabled.currentValue && this.fromAuditSearch){
          this.clearDateTimePicker();
      }
    }
    // if(changes && changes.minDate){
    //   if(typeof changes.minDate.currentValue=='string'){
    //     this.minDate = this.shareData.convertDate(changes.minDate.currentValue,true);
    //     let cDate : NgbDate = this.datepickerCtrl.value;
    //     if(cDate){
    //       if(this.minDate && this.minDate.day>cDate.day && this.minDate.month==cDate.month && this.minDate.year==cDate.year){
    //         if(this.formSubmitted){
    //           this.dpRef.nativeElement.classList.add('is-invalid');
    //         }
    //       }else{
    //         this.dpRef.nativeElement.classList.remove('is-invalid');

    //       }
    //     }

    //   }
    // }
    if(changes && changes.controlValue){
      if(typeof changes.controlValue.currentValue=='string'){
        if(changes.controlValue.currentValue == "0000-00-00"){
          // this.clearDatePicker();
          // this.datepickerCtrl.reset();

        }else{
          if(this.isTimePicker){
            let datetime = changes.controlValue.currentValue;
            if(datetime && datetime!=''){
              let dateTimeArr = datetime.split(' ');
              let newDateObj = this.shareData.convertDate(dateTimeArr[0],true);
              let newTimeObj = this.shareData.convertTime(dateTimeArr[1],true);
              this.dateModel = newDateObj;
              this.timeModel = newTimeObj;
              let displayDate = this.formatDateToStr(newDateObj) + ' ' + this.formatTimeToStr(newTimeObj);
              this.form.dateString.setValue(displayDate);

            }
          }
          // this.datepickerCtrl.setValue(this.shareData.convertDate(changes.controlValue.currentValue,true));
          // this.addInvalidClass();

        }
      }else{
          this.clearDateTimePicker();
      }
    }
    if(changes && changes.formSubmitted){
      if(changes.formSubmitted.currentValue){
      }

    }
  }
  // addInvalidClass(){
  //   if(this.formSubmitted && this.datepickerCtrl.status=='INVALID'){
  //     this.dpRef.nativeElement.classList.add('is-invalid');
  //   }else{
  //     this.dpRef.nativeElement.classList.remove('is-invalid');

  //   }
  // }
  ngOnDestroy(){
    if(this.timeSubscription){
      this.timeSubscription.unsubscribe();
    }
  }
  // clearDatePicker(){
  //   this.datepickerCtrl.reset();
  //   this.controlID.reset('');
  // }
  // subscribeDateControl(){

  //   this.dateSubscription = this.datepickerCtrl.valueChanges.subscribe(val=>{
  
  //     if(this.datepickerCtrl.status=='VALID'){
  //       if(val){
  //         this.controlID.setValue(this.shareData.convertDate(val));
  //       }
  //     }else{
  //         if(this.minDate){
  //           this.controlID.setErrors({ngbDate : {requiredBefore : this.minDate}});
  //         }
  //     }

  //   });
  // }
  // onFocusOut(){
  //   if(this.datepickerCtrl.status=='INVALID'){
  //     this.controlID.reset('');
  //     this.datepickerCtrl.reset();
  //   }
  // }
  onFocusOutDatepicker(){
    let dateVal = this.form.dateString.value;
    if(dateVal && dateVal!=''){
      if(this.isTimePicker){
        let dateTimeArr = dateVal.split(' ');
        let cDate = this.shareData.convertDate(dateTimeArr[0],true);
        let cTime = this.shareData.convertTime(dateTimeArr[1],true);
        dateTimeArr[1] = this.formatTimeToStr(cTime);
        this.form.dateString.setValue(dateTimeArr[0]+' '+dateTimeArr[1]);

        
        this.dateModel = cDate;
        this.timeModel = cTime;
        this.setControlIDVal();
      }
    }else{
      this.controlID.reset();
    }

  }
  dateSelected(evt,popOverRef){
    let date : NgbDateStruct = evt;
    if(evt && evt.type!='select'){
      let selectedDate =this.formatDateToStr(date);
      let selectedTime = this.formatTimeToStr(this.timeModel);
      this.form.dateString.setValue(selectedDate) ;
      if(this.isTimePicker){
          this.form.dateString.setValue(this.form.dateString.value+' '+selectedTime);
      }
      popOverRef.close();
      this.setControlIDVal();
    }

    this.date_selected.emit({event:event});

  }


  convertDisplayDateFormat(date : NgbDateStruct){
    return date.month + '/' + date.day + '/' + date.year;
  }
  clearDateTimePicker(){
    this.form.dateString.setValue('');
    this.controlID.reset();
    this.initDateTime();
  }

  /***********************************
          Helper Functions
   **********************************/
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
  formatDateToYMD(date){
    return date ? date.year +'-' +(this.isNumber(date.month) ? this.padNumber(date.month) : '') + "-" + (this.isNumber(date.day) ? this.padNumber(date.day) : '') :'';

  }
  formatDateToStr(date: NgbDateStruct): string {
    return date ?  (this.isNumber(date.month) ? this.padNumber(date.month) : '') + "/" + (this.isNumber(date.day) ? this.padNumber(date.day) : '') + "/" + date.year :'';
  }
  formatTimeToStr(time): string {
    
    return time ?  (this.isNumber(time.hour) ? this.padNumber(time.hour) : '') + ":" + (this.isNumber(time.minute) ? this.padNumber(time.minute) : '') : '';
  }
  /***********************************/

}
