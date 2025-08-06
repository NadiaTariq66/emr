import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-patient-statement-settings',
  templateUrl: './patient-statement-settings.component.html',
  styleUrls: ['./patient-statement-settings.component.css']
})
export class PatientStatementSettingsComponent implements OnInit {

  constructor(
    private fb : FormBuilder,
    private billingService : BillingService,
    private toasterService : ToastrService,
    private router : Router,
    private shareData : ShareDataService,
    private settingService : SettingService
  ) {}
  formSubmitted : boolean = false;  
  @Output('statementUpdated') statementUpdated = new EventEmitter<any>();
  clearingHouseList = [];
  color="#14BD7D";
  header_font_color="#FFFFFF";
  practice_id = localStorage.getItem('current_practice_id');
  user_id = localStorage.getItem('user_id');
  showSaveButton = true;
  ngOnInit() {
    this.getClearingHouseList();
    this.searchStatementSettings();
    if((this.practice_id == '204' || this.practice_id == '449')  && this.user_id != '4232'){
      this.statementSettingForm.disable();
      this.showSaveButton = false;
    }
    console.log("Enabled:",this.statementSettingForm.enabled);
  }
  statementSettingForm = this.fb.group({
    id :['',[]],
    is_payment_due : ['payment_due',[]],
    payment_due_days : ['',[Validators.required,Validators.min(1)]],
    is_display_credit_card : [false,[]],
    is_print_support_contact : [false,[]],
    phone : ['',[]],
    ext : ['',[]],
    office_start_hours : ['',[]],
    office_start_minutes : ['',[]],
    office_start_meridiem : ['AM',[]],
    office_end_hours : ['',[]],
    office_end_minutes : ['',[]],
    office_end_meridiem : ['PM',[]],
    support_contact_email : ['',[Validators.email]],
    header_address_type : ['practice',[]],
    payable_address_type : ['practice',[]],
    dunning_message : ['',[]],
    is_active : [true,[]],
    header_custom_name : ['',[]],
    header_custom_address1 : ['',[]],
    header_custom_address2 : ['',[]],
    header_custom_city : ['',[]],
    header_custom_state : ['',[]],
    header_custom_zip  : ['' ,{
      // validators: Validators.required,
      updateOn: 'blur'
    }],
    payable_custom_name :['',[]],
    payable_custom_address1 : ['',[]],
    payable_custom_address2 : ['',[]],
    payable_custom_city : ['',[]],
    payable_custom_state : ['',[]],
    payable_custom_zip  : ['' ,{
      // validators: Validators.required,
      updateOn: 'blur'
   }],
   cycle_days : ['',[]],
   clearing_house_id:['',[]],
   print_count:['',[]],
   finance_charges:['',[]],
   rate_per_page:['',[]],
   is_rate_apply:[false,[]],
   header_font_size : ['13',[]],
   font_size : ['13',[]],
   split_by_tax_id : [false,[]],
  });
  get form(){
    return this.statementSettingForm.controls;
  }
  changePaymentDueRadio(evt){
    if(evt){
      let val = evt.target.value;
      if(val=='immediately'){
        this.form.payment_due_days.setValue('');
        this.form.payment_due_days.clearValidators();
        this.form.payment_due_days.disable();
      }else{
        this.form.payment_due_days.setValidators([Validators.required,Validators.min(1)]);
        this.form.payment_due_days.setErrors({required : true,min:true});
        if(this.statementSettingForm.enabled){
          this.form.payment_due_days.enable();
        }
      }
    }
  }
  changeStatementHeader(evt){
    if(evt){
      let val = evt.target.value;
      if(val!='custom'){
        this.form.header_custom_name.setValue('');
        this.form.header_custom_address1.setValue('');
        this.form.header_custom_address2.setValue('');
        this.form.header_custom_city.setValue('');
        this.form.header_custom_state.reset();
        this.form.header_custom_zip.setValue('');

        this.form.header_custom_name.clearValidators();
        this.form.header_custom_address1.clearValidators();
        this.form.header_custom_zip.clearValidators();
      }else{
        this.form.header_custom_name.setValidators([Validators.required]);
        this.form.header_custom_name.setErrors({required : true});

        this.form.header_custom_address1.setValidators([Validators.required]);
        this.form.header_custom_address1.setErrors({required : true});

        this.form.header_custom_zip.setValidators([Validators.required]);
        this.form.header_custom_zip.setErrors({required : true});
      }
      this.form.header_custom_address1.updateValueAndValidity();
      this.form.header_custom_zip.updateValueAndValidity();
      this.form.header_custom_name.updateValueAndValidity();


    }
  }
  changePayableHeader(evt){
    if(evt){
      let val = evt.target.value;
      if(val!='custom'){
        this.form.payable_custom_name.setValue('');
        this.form.payable_custom_address1.setValue('');
        this.form.payable_custom_address2.setValue('');
        this.form.payable_custom_city.setValue('');
        this.form.payable_custom_state.reset();
        this.form.payable_custom_zip.setValue('');

        this.form.payable_custom_address1.clearValidators();
        this.form.payable_custom_zip.clearValidators();
        this.form.payable_custom_name.clearValidators();

      }else{
        this.form.payable_custom_name.setValidators([Validators.required]);
        this.form.payable_custom_name.setErrors({required : true});

        this.form.payable_custom_address1.setValidators([Validators.required]);
        this.form.payable_custom_address1.setErrors({required : true});

        this.form.payable_custom_zip.setValidators([Validators.required]);
        this.form.payable_custom_zip.setErrors({required : true});
      }
      this.form.payable_custom_address1.updateValueAndValidity();
      this.form.payable_custom_zip.updateValueAndValidity();
      this.form.payable_custom_name.updateValueAndValidity();

    }
  }
  changeSupportContact(evt){
    if(evt){
      if(evt.target.checked){
        this.form.phone.setValidators([Validators.required]);
        this.form.phone.setErrors({required : true});

        this.form.office_start_hours.setValidators([Validators.required]);
        this.form.office_start_hours.setErrors({required : true});

        this.form.office_start_minutes.setValidators([Validators.required]);
        this.form.office_start_minutes.setErrors({required : true});

        this.form.office_end_hours.setValidators([Validators.required]);
        this.form.office_end_hours.setErrors({required : true});

        this.form.office_end_minutes.setValidators([Validators.required]);
        this.form.office_end_minutes.setErrors({required : true});
      }else{
        this.form.phone.clearValidators();
        this.form.office_start_hours.clearValidators();
        this.form.office_start_minutes.clearValidators();
        this.form.office_end_hours.clearValidators();
        this.form.office_end_minutes.clearValidators();
      }
        this.form.phone.updateValueAndValidity();
        this.form.office_start_hours.updateValueAndValidity();
        this.form.office_start_minutes.updateValueAndValidity();
        this.form.office_end_hours.updateValueAndValidity();
        this.form.office_end_minutes.updateValueAndValidity();
    }
  }
  validateHours(ctrlName){
    let val = this.form[ctrlName].value;
    if(val%12!=0){
      if((val%12)>9){
        this.form[ctrlName].setValue(val%12);
      }else{
        this.form[ctrlName].setValue('0'+(val%12));
      }
    }

  }
  validateMinutes(ctrlName){
    let val = this.form[ctrlName].value;
    if(val%60!=0){
      if((val%60)>9){
        this.form[ctrlName].setValue(val%60);
      }else{
        this.form[ctrlName].setValue('0'+(val%12));
      }
    }

  }
  beforeSave(obj){
    if(obj['is_payment_due']=='payment_due'){
      obj['is_payment_due'] = true;
    }else{
      obj['is_payment_due'] = false;
      obj['payment_due_days'] = "immediately";
    }
    obj['color']=this.color;
    obj['header_font_color']=this.header_font_color;
      
    if(!obj['header_font_size']){
      obj['header_font_size'] = 13; // Default Font Size
    }
    if(!obj['font_size']){
      obj['font_size'] = 13; // Default Font Size
    }
  }
  searchStatementSettings(){
    this.shareData.showHideLoader('show');
    this.billingService.getPatientStatementSettingList({}).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
        if(response.data){
          if(response.data[0]){
            if(response.data[0]['is_payment_due']){
              response.data[0]['is_payment_due'] = 'payment_due';
            }else{
              response.data[0]['is_payment_due'] = 'immediately';
            }
            if(response.data[0]['color']){
              this.color=response.data[0]['color']
            }
            if(response.data[0]['header_font_color']){
              this.header_font_color=response.data[0]['header_font_color']
            }
            
            this.statementSettingForm.patchValue(response.data[0]);
            this.changePayableHeader({target : {value : response.data[0]['payable_address_type']}})
            this.changeStatementHeader({target : {value : response.data[0]['header_address_type']}})
            this.changePaymentDueRadio({target : {value : response.data[0]['is_payment_due']}})
            this.isRateApply(this.form.is_rate_apply.value);
            localStorage.setItem('is_split_by_tax_id',JSON.stringify(response.data[0]['split_by_tax_id']));
          }
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  savePatientStatementSetting(){
    this.formSubmitted = true;
    if(this.statementSettingForm.valid){
      var statementObj = Object.assign({},this.statementSettingForm.getRawValue());
      this.beforeSave(statementObj);
      this.shareData.showHideLoader('show');
      this.billingService.savePatientStatementSetting(statementObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
          this.searchStatementSettings();
          this.statementUpdated.emit({status : true,dunning_message : statementObj.dunning_message});
        }else{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });

    }else{
      console.log(this.statementSettingForm);
    }
  }

  getClearingHouseList(){
    this.settingService.getClearingHouseLookup({
       params : {
         cache : false,
         is_submitted_statement:1,
      }
      }).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.clearingHouseList = response.data;
        }
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }

  isRateApply(applied){
      if(applied){
        this.form.rate_per_page.disable();
      }else{
        if(this.statementSettingForm.enabled){
          this.form.rate_per_page.enable();
        }
      }
        this.form.rate_per_page.updateValueAndValidity();
  }
}
