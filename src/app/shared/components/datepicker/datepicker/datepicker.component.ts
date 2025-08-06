import { Component, OnInit, Input, OnDestroy, OnChanges, ViewChild, ElementRef,AfterContentChecked, ChangeDetectorRef } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService } from 'src/app/shared/services';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-datepicker',
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.css']
})
export class DatepickerComponent implements OnInit,OnDestroy,OnChanges {

  constructor(
    private shareData : ShareDataService,
    private detection: ChangeDetectorRef
  ) { }
  @ViewChild("dpRef") private dpRef: ElementRef<any>;
  @Input('custom-class') customClass = '';
  @Input('label') label = 'Date Picker';
  @Input('formControlID') controlID : FormControl;
  @Input('formControlValue') controlValue : string = '';
  @Input('formSubmitted') formSubmitted : boolean = false;
  @Input('isRequired') isRequired : boolean = false;
  @Input('minDate') minDate : NgbDate = null;
  @Input('maxDate') maxDate : NgbDate = null;
  datepickerCtrl = new FormControl(null);
   dateSubscription : Subscription;
  ngOnInit() {
    if(this.isRequired){
      this.datepickerCtrl.setValidators(Validators.required);
    }
    this.subscribeDateControl();
  }
  // ngAfterContentChecked(){
  //   console.log('Adfer');
  //   this.detection.detectChanges();
  // }
  // ngDoCheck(){
  //   console.log('ngDoCheck');
  // }
  ngOnChanges(changes){
    if(changes && changes.minDate){
      if(typeof changes.minDate.currentValue=='string'){
        this.minDate = this.shareData.convertDate(changes.minDate.currentValue,true);
        let cDate : NgbDate = this.datepickerCtrl.value;
        if(cDate){
          if(this.minDate && this.minDate.day>cDate.day && this.minDate.month==cDate.month && this.minDate.year==cDate.year){
            if(this.formSubmitted){
              this.dpRef.nativeElement.classList.add('is-invalid');
            }
          }else{
            this.dpRef.nativeElement.classList.remove('is-invalid');

          }
        }

      }
    }
    if(changes && changes.controlValue){
      if(typeof changes.controlValue.currentValue=='string'){
        if(changes.controlValue.currentValue == "0000-00-00"){
          // this.clearDatePicker();
          this.datepickerCtrl.reset();

        }else{
          this.datepickerCtrl.setValue(this.shareData.convertDate(changes.controlValue.currentValue,true));
          this.addInvalidClass();

        }
      }else{
        this.addInvalidClass();
      }
    }
    if(changes && changes.formSubmitted){
      if(changes.formSubmitted.currentValue){
        this.addInvalidClass();
      }

    }
  }
  addInvalidClass(){
    if(this.formSubmitted && this.datepickerCtrl.status=='INVALID'){
      this.dpRef.nativeElement.classList.add('is-invalid');
    }else{
      this.dpRef.nativeElement.classList.remove('is-invalid');

    }
  }
  ngOnDestroy(){
    if(this.dateSubscription){
      this.dateSubscription.unsubscribe();
    }
  }
  clearDatePicker(){
    this.datepickerCtrl.reset();
    this.controlID.reset('');
  }
  // selectedDate(evt){
  //   this.controlID.setValue(this.shareData.convertDate(evt));
  // }
  subscribeDateControl(){

    this.dateSubscription = this.datepickerCtrl.valueChanges.subscribe(val=>{
      // if(val && val.length==2){
      //   let v = val + '/';
      //   this.datepickerCtrl.patchValue(v,{emitEvent : false});
      // }else if(val && val.length==5){
      //   let v = val + '/';
      //   this.datepickerCtrl.setValue(v,{emitEvent : false});
      // }
      // console.log('v:',this.datepickerCtrl.value);
      if(this.datepickerCtrl.status=='VALID'){
        if(val){
          this.controlID.setValue(this.shareData.convertDate(val));
        }
      }else{
          if(this.minDate){
            this.controlID.setErrors({ngbDate : {requiredBefore : this.minDate}});
          }
      }

    });
  }
  onFocusOut(){
    if(this.datepickerCtrl.status=='INVALID'){
      this.controlID.reset('');
      this.datepickerCtrl.reset();
    }
  }

}
