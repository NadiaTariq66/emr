import { Component, OnInit, Input, OnDestroy, EventEmitter, Output, OnChanges, SimpleChanges } from '@angular/core';
import { AbstractControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { CommonService, } from '../../services';
import { ToastrService } from 'ngx-toastr';
import { zip } from 'rxjs/operators';
import { state } from '@angular/animations';
import { 
  SettingService, 
  ShareDataService 
} from '../../services';
import { THROW_IF_NOT_FOUND } from '@angular/core/src/di/injector';

@Component({
  selector: 'app-zip',
  templateUrl: './zip.component.html',
  styleUrls: ['./zip.component.css']
})
export class ZipComponent implements OnInit,OnChanges {
@Input('form') form:FormGroup;
@Input('zip') zip:any = 'zip';
@Input('city') city:any = 'city';
@Input('state') state:any = 'state';
@Input('cssClass') cssClass:string = 'col-md-3';
@Input('formSubmitted') formSubmitted:boolean = false;
@Input('zipRequired') zipRequired:boolean = true;
@Input('zip_label') zip_label:any = 'Zip';
@Input('city_label') city_label:any = 'City';
@Input('state_label') state_label:any = 'State';
@Input('IsZip5to9') IsZip5to9:boolean = false;
@Input('states') states:any = [];
@Input('disableZipCodeFunctionality') disableZipCodeFunctionality:boolean = false; // to disable zip code functionality to load cities
@Input('county') county:any = 'county';
@Input('county_label') county_label:any = 'County';
@Input('has_county_field') has_county_field:boolean = false;
@Input('counties') counties:any = [];
@Input('country') country:any = "USA";
@Input('is_country_manually_changed') is_country_manually_changed : boolean = false;
country_states = [];
zipCodePlaceHolder = "Type Here..";

maxlength = 5;
showZipLoader:boolean = false;
zipControl:any;
cityControl:any;
stateControl:any;
zipSubscriber:any;
countyControl:any;
stateSubscriber:any;
citySubscriber:any;
showCountyLoader:boolean = false;
  constructor(
    private CommonService:CommonService,
    public SettingService: SettingService,
    public ShareData: ShareDataService,
    public toastr:ToastrService
  ) { }
  ngOnInit() {
    if(!this.states || this.states.length<=0)
       this.getCountryStateListing();

    this.zipControl = this.form.controls[this.zip];
    this.cityControl = this.form.controls[this.city];
    this.stateControl = this.form.controls[this.state];
    if(this.has_county_field) {
      this.countyControl = this.form.controls[this.county];
    }

    this.zipCodeValidation(); 
    
      

    this.zipSubscriber = this.zipControl.valueChanges.subscribe(val => {
      if(this.zipControl.valid && this.zipControl.dirty){
        this.getCityFromZip(val);
        if(this.has_county_field) {
          this.getCountiesFromZipCityState();
        }
      }else if(!this.zipControl.valid && this.zipControl.dirty){
        // this.toastr.error('Please enter valid ZIP!');
      }
    });

    this.stateSubscriber = this.stateControl.valueChanges.subscribe(val => {
      if(this.stateControl.valid && this.stateControl.dirty){
        if(this.has_county_field) {
          this.getCountiesFromZipCityState();
        }
      }else if(!this.stateControl.valid && this.stateControl.dirty){
      }
    });
    this.citySubscriber = this.cityControl.valueChanges.subscribe(val => {
      if(this.cityControl.valid && this.cityControl.dirty){
        if(this.has_county_field) {
          this.getCountiesFromZipCityState();
        }
      }else if(!this.cityControl.valid && this.cityControl.dirty){
      }
    });
  }
  ngOnChanges(changes: SimpleChanges): void {
    console.log("changes:",changes);
    if(changes && changes['country'] && changes['country']['currentValue']){
      this.onCountryChange(changes['country']['currentValue']);
    }
  }

  ngOnDestroy(){
    this.zipSubscriber.unsubscribe();
    if(this.stateSubscriber) {
      this.stateSubscriber.unsubscribe();
    }
    if(this.citySubscriber) {
      this.citySubscriber.unsubscribe();
    }
  }
  getStateLIsting(){
    this.ShareData.showHideLoader('show');
    this.CommonService.getStateList({params:{cache:true}}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        let data = response.data;
        this.states = data;
      }
    },err=>{});
  }
  getCityFromZip(val){

    if(this.disableZipCodeFunctionality)
       return;

    let data = {
      params:{
        zipcode:val
      }
    }
    this.showZipLoader = true;
    this.CommonService.getCityFromZip(data).subscribe(res=>{
      this.showZipLoader = false;
      var response = res['response'];
      if(response.code==0){
        let data = response.data;
        if(data.city){
          this.cityControl.setValue(data.city[0].city);
        }
        if(data.state){
          this.stateControl.setValue(data.state.state);
        }
      }
    },err=>{});
  }

  formatInput(event){

    var value = event.target.value;
    if(value){
      if(this.country!='CAN'){
        event.target.value = this.replaceCharacters(value);
      }
      this.zipControl.setValue(event.target.value);
    }
  }

  replaceCharacters(value) {
    var regExpr = /[^0-9]/g;
    return value.replace(regExpr, "");
  }

  getCountiesFromZipCityState(){
    if(this.zipControl.value || this.stateControl.value || this.cityControl.value) {
        let data = {
          params:{}
        }
        if(this.zipControl.value)
          data.params['zip'] = this.zipControl.value;
        if(this.stateControl.value)
          data.params['state'] = this.stateControl.value;
        if(this.cityControl.value)
          data.params['city'] = this.cityControl.value;
        this.showCountyLoader = true;
        this.CommonService.getCountiesFromZipCityState(data).subscribe(res=>{
          this.showCountyLoader = false;
          var response = res['response'];
          if(response.code==0){
            this.counties = response.data;
          }
        },err=>{});
    }
    
  }
  formatProperCase(fieldName: string) {
    let value = this.form.get(fieldName).value;
    if (value && typeof value === 'string') {
      const formatted = value
        .toLowerCase() // convert full input to lowercase
        .split(' ')    // split by spaces to get individual words
        .map(word => word.charAt(0).toUpperCase() + word.slice(1)) // capitalize each word
        .join(' ');    // join words back together with space
      this.form.get(fieldName).setValue(formatted, { emitEvent: false });
    }
  }
  getCountryStateListing(){
    this.ShareData.showHideLoader('show');
    this.country_states = [];
    this.CommonService.getCountryStateList({params:{cache:true}}).subscribe(res=>{
      this.ShareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        let data = response.data;
        this.country_states = data;
        if(this.country && data[this.country]){
          this.states = data[this.country];
        }else{
          this.states = data['USA'];
        }
      }
    },err=>{});
  }
  onCountryChange(val){
    if(this.is_country_manually_changed){
      if(this.stateControl){
        this.stateControl.reset();
      }
      if(this.zipControl){
        this.zipControl.reset();
      }
    }
    
    this.states = [];
    if(val && this.country_states[val]){
      this.states = this.country_states[val];
      console.log("states:",this.states);
    }
    this.zipCodeValidation();
  }
  zipCodeValidation() {
    if(!this.zipControl){
      return;
    }
    const currentValidator = this.zipControl.validator;
    let preservedValidators: ValidatorFn[] = [];

    // Known patterns
    const patternCAN = /^[A-Za-z]\d[A-Za-z][ ]?\d[A-Za-z]\d$/;
    const patternUS5 = /^(?=[0-9]*$)(?:.{5})$/;
    const patternUS5or9 = /^(?=[0-9]*$)(?:.{5}|.{9})$/;

    // Extract only non-pattern validators (custom, required, etc.)
    if (currentValidator) {
      preservedValidators = [currentValidator].filter(fn => {
        const dummy = { value: 'ABC123' } as AbstractControl;
        const result = fn(dummy);
        return (!result || (result && !result.pattern));
      });
    }

    // Add new pattern validator
    if (this.country === 'CAN') {
      preservedValidators.push(Validators.pattern(patternCAN));
      this.maxlength = 7;
      this.zipCodePlaceHolder = "A1A 1A1";
    } else {
      const pattern = this.IsZip5to9 ? patternUS5or9 : patternUS5;
      preservedValidators.push(Validators.pattern(pattern));
      this.maxlength = this.IsZip5to9 ? 15 : 5;
      this.zipCodePlaceHolder = "Type Here..";
    }

    // Apply validators
    this.zipControl.setValidators(preservedValidators);
    this.zipControl.updateValueAndValidity();
}

}
