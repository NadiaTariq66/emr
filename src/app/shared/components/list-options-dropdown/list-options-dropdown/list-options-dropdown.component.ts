import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { api_params, SettingService } from 'src/app/shared/services';

@Component({
  selector: 'app-list-options-dropdown',
  templateUrl: './list-options-dropdown.component.html',
  styleUrls: ['./list-options-dropdown.component.css']
})
export class ListOptionsDropdownComponent implements OnInit {
  @Input('form') form:FormGroup;
  @Input('list_option_id') list_option_id:any = '';
  @Input('controlName') controlName = '';
  @Input('label') label:any = '';
  @Input('cssClass') cssClass:string = 'col-md-3';
  @Input('formSubmitted') formSubmitted:boolean = false;
  @Input('isRequired') isRequired:boolean = false;
  @Input('isMultiple') isMultiple:boolean = false;
  @Input('isSearchable') isSearchable:boolean = true;
  @Input('isClearable') isClearable:boolean = true;
  @Input('bindValueKey') bindValueKey:any = '';
  @Output('listOptionEmittedValue') listOptionEmittedValue = new EventEmitter<any>();

  formControl:any;
  originalList = [];
  filteredList = [];
  valueChange:any;
  constructor(private settingService : SettingService,
    private toasterService : ToastrService,) { }

  ngOnInit() {
    this.formControl = this.form.controls[this.controlName];
    this.getListOptionUtilities();
    // this.bindValueKey ? obj[this.bindValueKey] : obj.option_id == value
    this.valueChange = this.formControl.valueChanges.subscribe(
      value => {
        this.filteredList = this.originalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && (this.bindValueKey ? obj.title.toLowerCase() == value.toLowerCase() : obj.option_id == value))
        );
      }
    );
  }
  ngOnDestroy(){
    if(this.valueChange){
      this.valueChange.unsubscribe();
    }
  }
  getListOptionUtilities(){
    let utilityLookupUrl = this.getListOptionLookupUrl();
    var paramObj = {params : {cache : true,is_ipms:true}};
    this.settingService.getListOptionUtilities(paramObj,utilityLookupUrl).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.originalList = response.data;
        this.filteredList = [...this.originalList];
        //do this to filter data on first load
        this.formControl.setValue(this.formControl.value);
      }else{
      this.toasterService.error(response.msg);
  
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  
  getListOptionLookupUrl(){
    for (let key in api_params){
      const value = api_params[key];
      if(value.includes(this.list_option_id)){
        return value;
      }
     }
  }
  changeListOption(option_id){
    this.listOptionEmittedValue.emit(option_id);
  }
}
