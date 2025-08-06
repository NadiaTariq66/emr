import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonService, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { Practice } from 'src/app/shared/models/Practice';

@Component({
  selector: 'app-add-plan-hcfa-setting',
  templateUrl: './add-plan-hcfa-setting.component.html',
  styleUrls: ['./add-plan-hcfa-setting.component.css']
})
export class AddPlanHcfaSettingComponent implements OnInit,OnDestroy {

  @Input('popupSettings') popupSettings:any = {};
  @Output('popupResults') popupResults:EventEmitter<any> = new EventEmitter(); 

  formSubmitted : boolean = false;
  modeParamSubscription;
  planHcfaSettingID = '';
  listSettingFlag = false;
  billingProviderList = [];
  renderingProviderList = [];
  serviceLocationList = [];
  locationList = [];
  isDentalEnabled = false;
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private commonService : CommonService, 

  ) { }

  ngOnInit() {
    this.getBillingProviderUtility();
    this.getRenderingProviderUtility();
    this.getServiceLocationUtility();
    this.getLocationUtility();
    this.subscribeCurrentPractice();
   
    if(this.popupSettings && this.popupSettings.view=='popup'){
      if(this.popupSettings && this.popupSettings.itemId){
        this.planHcfaSettingID = this.popupSettings.itemId;
      }
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.planHcfaSettingID = p.get('id'); 
      });
    }

    if(this.planHcfaSettingID && this.planHcfaSettingID !=null && this.planHcfaSettingID!=''){
      this.getPlanHcfaSettingsData(this.planHcfaSettingID);
    }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('plan-hcfa-list-setting');
      this.listSettingFlag = false;
    }
  }
  planHcfaSettingForm = this.fb.group({
    id : ['' , []],
    plan_id: [null, [Validators.required]],
    plan : [null,[Validators.required]],
    location_id: [null, [Validators.required]],
    pos : [null,[Validators.required]],
    rendering_provider_id: [null,[]],
    service_location_id: [null,[]],
    billing_provider_id: [null,[]],
    is_active : [true , []],
    is_24J_qualifier : [false , []],
    is_32B_qualifier : [false , []],
    is_33B_qualifier : [false , []],

  })
  get form(){
    return this.planHcfaSettingForm.controls;
  }
  beforeSavePlanHcfaSettings(obj){
    obj['24J'] = obj.rendering_provider_id;
    delete obj.rendering_provider_id
 
    obj['32B'] = obj.service_location_id;
    delete obj.service_location_id

  
    obj['33B'] = obj.billing_provider_id;
    delete obj.billing_provider_id
 
    delete obj.plan;
  }
  savePlanHcfaSetting(){
    this.formSubmitted = true;
    if(this.planHcfaSettingForm.valid){
      var planHcfaSettingObj = Object.assign({},this.planHcfaSettingForm.getRawValue());
      this.beforeSavePlanHcfaSettings(planHcfaSettingObj);

      this.shareData.showHideLoader('show');
      this.settingService.savePlanHcfaSettings(planHcfaSettingObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
          if(this.popupSettings && this.popupSettings.view == 'popup'){
            this.popupResults.emit(response);
          }else{
            this.closePlanHcfaSettings();
          }
        }else{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }
  }
  closePlanHcfaSettings(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('plan-hcfa-list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.planHcfaSettingID
    this.shareData.setLocalData('plan-hcfa-list-setting',listSetting);
    this.router.navigate(['setting/insurance-setup/plan-hcfa-settings']);
  }
  getPlanHcfaSettingsData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getPlanHcfaSettingsListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0]['children'][0];
           this.planHcfaSettingForm.patchValue(data);
           let obj = {id:data.plan_id,name:data.ins_plan};
           this.form.plan.patchValue(obj);
           if(data['24J'] && data['24J'] != '0'){
            this.form.rendering_provider_id.patchValue(data['24J']);
           }
           if(data['32B'] && data['32B'] != '0'){
            this.form.service_location_id.patchValue(data['32B']);
          }
          if(data['33B'] && data['33B'] != '0'){
            this.form.billing_provider_id.patchValue(data['33B']);
          }
        }
        this.shareData.showHideLoader('hide');
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  getRenderingProviderUtility(){
    var paramObj = { params : {cache : true}};

    this.settingService.getRenderingProviderUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      
      if(response.code==0){
        if(response.data){
          this.renderingProviderList = response.data;
        }

      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getBillingProviderUtility(){
    var paramObj = { params : {cache : true}};

    this.settingService.getBillingProviderUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      
      if(response.code==0){
        if(response.data){
          this.billingProviderList = response.data;
        }
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getServiceLocationUtility(){
    var paramObj = { params : {cache : true}};

    this.settingService.getServiceLocationUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      
      if(response.code==0){
        if(response.data){
          this.serviceLocationList = response.data;
        }
      }else{
      this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  getLocationUtility() {
    var paramObj = {
      params: {
        response: 'list',
      }
    }
    this.locationList = [];
    this.commonService.getLocationListing(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.locationList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }

  getSelectedPlan(event){
    let plan_id = event.plan_id?event.plan_id : event;
    this.form.plan_id.setValue(plan_id);
  }
  /**************************************************
            CURRENT PRACTICE STATUS SUBSCRIPTION
  **************************************************/
  currentPracticeSubscription : Subscription;
  currentPractice : Practice = null;
    subscribeCurrentPractice(){
      this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
        if(this.currentPractice && this.currentPractice.id != currPractice.id){
          return;
        }
        this.currentPractice = currPractice;

        if(this.currentPractice){
          this.isDentalEnabled = this.currentPractice['is_dental'];
        }
      })
    }
/******************************************************/
changeRenderingProvider(event){
  if(!event)
    this.form.is_24J_qualifier.setValue(false);
}
changeServiceLocation(event){
  if(!event)
    this.form.is_32B_qualifier.setValue(false);
}
changeBillingProvider(event){
  if(!event)
    this.form.is_33B_qualifier.setValue(false);
}
}
