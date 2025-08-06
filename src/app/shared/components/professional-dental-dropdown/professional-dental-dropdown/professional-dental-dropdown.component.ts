import { Component, OnInit, Input, OnDestroy, EventEmitter, Output } from '@angular/core';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { zip } from 'rxjs/operators';
import { state } from '@angular/animations';
import { api_params, SettingService } from 'src/app/shared/services';


@Component({
  selector: 'app-professional-dental-dropdown',
  templateUrl: './professional-dental-dropdown.component.html',
  styleUrls: ['./professional-dental-dropdown.component.css']
})
export class ProfessionalDentalDropdownComponent implements OnInit {
@Input('form') form:FormGroup;
@Input('controlName') controlName = '';
@Input('cssClass') cssClass:string = '';
@Input('label') label:string = 'Plan Type';
@Input('formSubmitted') formSubmitted:boolean = false;
@Input('apiUrl') apiUrl:string = api_params.GET_UTILITIES_PLAN_TYPES_URL;
@Input('isFromDentalPlans') isFromDentalPlans:boolean = false;
@Output('onPlanTypeChange') onPlanTypeChange = new EventEmitter();
list : Array<any> = [];
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService
  ) { }
  ngOnInit() {
    console.log('init professonal-dental');
    this.getTypeList();
  }
  getTypeList(){
    this.settingService.getPlanTypesUtilities(this.apiUrl).subscribe(res=>{
      let response = res['response'];
      if(response.code==0){
        this.list = response.data;

        if(!this.isFromDentalPlans){
          this.list.splice(
            this.list.indexOf(
            this.list.filter(x=>x.option_id=="2")[0], 0)
          ,1);
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  onChange(evt){
    this.onPlanTypeChange.emit(evt);
  }
}
