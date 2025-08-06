import { Component, OnInit } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import {
  SettingService,
  ShareDataService,
} from "src/app/shared";
import { ToastrService } from "ngx-toastr";
@Component({
  selector: 'app-billing-settings',
  templateUrl: './billing-settings.component.html',
  styleUrls: ['./billing-settings.component.css']
})
export class BillingSettingsComponent implements OnInit {

  formSubmitted: boolean = false;
  current_practice_id = "";
  providersList = [];
  constructor( private fb: FormBuilder,
    private settingService: SettingService,
    private toasterService: ToastrService,
    private shareData: ShareDataService,) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem("current_practice_id");
    this.getAllProviders();
    this.getBillingSettings();
  }
  billingSettingForm = this.fb.group({
    id: ["", []],
    auto_generate_ccm_bill: [false, []],
    is_hold_claim_assignment : [false,[]],
    is_required_hold_reason : [false,[]],
    practice_provider_id : [null,[]],
    charge_with_followup_note : [false,[]],
  });
  get form() {
    return this.billingSettingForm.controls;
  }
  getBillingSettings() {
    var paramObj = { params: { practice_id: this.current_practice_id } };

    this.settingService.getBillingSettings(paramObj).subscribe(
      (res) => {
        var response = res["response"];

        if (response.code == 0 && response.data) {
          var data = response.data;
          this.billingSettingForm.patchValue(data);
        }
      },
      (err) => {
        this.toasterService.error(err.message);
      }
    );
  }
  beforeSaveSettings(obj){
     obj['practice_id'] = this.current_practice_id;
  }
  saveBillingSettingsForm(){
    this.formSubmitted = true;
    if(this.billingSettingForm.valid){
      var billingSettingObj = Object.assign({},this.billingSettingForm.getRawValue());
      this.beforeSaveSettings(billingSettingObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveBillingSettings(billingSettingObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          this.shareData.setAdminBillingSettingConfiguration(response.data);
          this.toasterService.success(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }
  }
  onHoldClaimsChange(event: any) {
    if(!event.target.checked){
      this.form.is_required_hold_reason.setValue(false);
    }
  }
  getAllProviders(){
    let queryParams:any = {
          params:{
            provider_type : 'rendering',
            role: 1,
            all: true,
            ipms: true,
            keyword_search: 1,
            user_status: true
          }
      }
      this.settingService.getAllProviders('rendering',queryParams).subscribe(res=>{
      if(res['response']['code']==0){
        this.providersList = res['response']['data'];
      }
      },err=>{
      });
  }
}
