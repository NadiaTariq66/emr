import { NgbDateParserFormatter, NgbCalendar } from "@ng-bootstrap/ng-bootstrap";
import { OnInit, Input, Component, OnDestroy } from "@angular/core";
import { FormGroup, FormControl } from "@angular/forms";

@Component({
  selector: 'custom-datepicker',
  templateUrl: './datepick.component.html',
  styleUrls: ['./datepick.component.css']
})
export class DatepickComponent implements OnInit,OnDestroy{

  constructor(private dateParser : NgbDateParserFormatter,private dateCalender:NgbCalendar) { }

  ngOnInit() {
    
    this.getToday();
    this.dateFormGroup.get(this.ctrlName).reset();
    this.dpStatusSubscription = this.dateFormGroup.get(this.ctrlName).statusChanges.subscribe(status=>{
      if(status=="INVALID"){
        this.dpError = "Invalid Datepicker"
      }else{
        this.dpError = "";
      } 
    });
    if(this.initDate=="true"){
      //this.dateFormGroup.get(this.controlName).setValue(this.currentDate);
//      this.pFormGroup.get('DOB').patchValue(this.currentDate);
    }

  }
  @Input('init-date') initDate;
  @Input('max-date') maxDate;
  @Input('control-name') ctrlName;
  @Input() dateFormGroup :FormGroup;
  dpError="";

  dpStatusSubscription;
 // @ViewChild('input') inputRef: ElementRef;
  
  currentDate;
  getToday(){
    // console.log('getToday:',this.dateCalender.getToday());
    // var d = new Date();
    // var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    // this.currentDate = this.dateParser.parse(newDate);
    // console.log('currentDate:',this.currentDate);
    this.currentDate = this.dateCalender.getToday();
    
   
    
  }
  setMaxDate(){
    if(this.maxDate=="true"){
      return this.currentDate;
    }else{
      return null;
    }
  }
  setMinDate(){

  }
  setInitDate(){
    //console.log('Initing Date:',this.initDate);
    return this.currentDate;
  }
  ngOnDestroy(){
    this.dpStatusSubscription.unsubscribe();
  }

}

