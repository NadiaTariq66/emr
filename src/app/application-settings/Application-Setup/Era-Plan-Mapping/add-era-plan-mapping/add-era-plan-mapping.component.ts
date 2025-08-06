
import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { CommonService, PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { Practice } from 'src/app/shared/models/Practice';

@Component({
  selector: 'app-add-era-plan-mapping',
  templateUrl: './add-era-plan-mapping.component.html',
  styleUrls: ['./add-era-plan-mapping.component.css']
})
export class AddEraPlanMappingComponent implements OnInit {
  formSubmitted : boolean = false;
  modeParamSubscription;
  eraPlanMappingID = '';
  listSettingFlag = false;
  isDentalEnabled = false;
  InsurancePlanList = [];
  constructor(   private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private patientService : PatientService, ) { }

  ngOnInit() {
    this.subscribeCurrentPractice();
    this.getInsurancePlanList().then(()=>{
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.eraPlanMappingID = p.get('id'); 
    });

    if(this.eraPlanMappingID && this.eraPlanMappingID !=null && this.eraPlanMappingID!=''){
      this.getPlanHcfaSettingsData(this.eraPlanMappingID);
    }
   })
  }
  eraPlanMappingForm = this.fb.group({
    id : ['' , []],
    app_plan: [null, [Validators.required]],
    is_active : [true , []],
    era_plan:['',[Validators.required]]
  })
  get form(){
    return this.eraPlanMappingForm.controls;
  }
  getSelectedPlan(event){
    let app_plan = event.app_plan?event.app_plan : event;
    this.form.app_plan.setValue(app_plan);
  }
  beforeSaveERAMappingSetting(obj){
        obj.app_plan=obj.app_plan.toString();
  }
  saveERAMappingSetting(){
    this.formSubmitted = true;
    if(this.eraPlanMappingForm.valid){
      var eraPlanMappingObj = Object.assign({},this.eraPlanMappingForm.getRawValue());
      this.beforeSaveERAMappingSetting(eraPlanMappingObj);

      this.shareData.showHideLoader('show');
      this.settingService.saveERAPlanSettings(eraPlanMappingObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
            this.closeERAMappingSettings();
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
  closeERAMappingSettings(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('era-plan-list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.eraPlanMappingID
    this.shareData.setLocalData('era-plan-list-setting',listSetting);
    this.router.navigate(['setting/application-setup/era-plan-mapping']);
  }
  getPlanHcfaSettingsData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getERAMappingListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          this.eraPlanMappingForm.patchValue(data);
          if(data.app_plan){
            let array = data.app_plan.split(',').map((str) => str.trim());
            this.form.app_plan.setValue(array);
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
  getInsurancePlanList(){
    return new Promise((resolve, reject) => {
    var paramObj = { 
      params:{
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all',
        cache : true
    }};
    this.shareData.showHideLoader('show');
    this.patientService.getPlanListLookup(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        this.InsurancePlanList = response.data;
      }else{
      this.toasterService.error(response.msg);
      }
      resolve(response);
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
      resolve(err);
    });
   });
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
}
