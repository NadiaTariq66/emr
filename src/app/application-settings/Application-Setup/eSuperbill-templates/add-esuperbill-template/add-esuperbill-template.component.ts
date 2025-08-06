import { Component, OnInit, ViewChild, OnDestroy, Input } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params, CommonService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { BillingService } from 'src/app/Billing/billing.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add-esuperbill-template',
  templateUrl: './add-esuperbill-template.component.html',
  styleUrls: ['./add-esuperbill-template.component.css']
})
export class AddEsuperbillTemplateComponent implements OnInit {
  formSubmitted : boolean = false;
  modeParamSubscription;
  templateID;
  listSettingFlag = false;
  eSuperbillTypeList = [{id:'1',name:'All'},{id:'2',name:'Specialty'},{id:'3',name:'Provider'}];
  specialtiesList : Array<any> = [];
  Codes = {};
  visitResaonType = [];
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private commonService : CommonService,
  ) { }

  ngOnInit() {
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.templateID = p.get('id') 
      if(this.templateID && this.templateID!=null && this.templateID!=''){
        this.getTemplateData(this.templateID);
      }     
    })    
    this.subscribeDentalPracticeStatus();
    // this.getESuperBillTemplateSettings();
    this.loadAllSpecialities();
    this.getVisitTypeUtility();
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }
  }
  templateForm = this.fb.group({
    id : ['' , []],
    title : ['' , [Validators.required]],
    type : ['1',[]],
    criteria : ['1',[Validators.required]],
    diagnosis_codes : ['',[]],//This is just for shared control purpose 
    cpt_codes : ['',[]], //This is just for shared control purpose 
    icd_10_codes : [[],[]],
    ChargeProcedure : [[],[]],
    specialty : [null,[]],
    provider : [null,[]],
    is_active : [true,[]],
    encounter_type_id:[null,[]],
  });
  get form(){
    return this.templateForm.controls;
  }
  changeESuperbilCriteria(obj){
    let evt = obj['id']?obj['id'] : obj;
    this.templateForm.get('provider').reset();
    this.templateForm.get('specialty').reset();

    if(evt=='1'){
      this.templateForm.get('provider').clearValidators();
      this.templateForm.get('specialty').clearValidators();
    }else if(evt=='2'){
      this.templateForm.get('provider').clearValidators();
      this.templateForm.get('specialty').setValidators([Validators.required]);
      this.templateForm.get('specialty').setErrors({required:true});
    }else if(evt=='3'){
      this.templateForm.get('specialty').clearValidators();
      this.templateForm.get('provider').setValidators([Validators.required]);
      this.templateForm.get('provider').setErrors({required:true});
    }
    this.templateForm.get('provider').updateValueAndValidity();
    this.templateForm.get('specialty').updateValueAndValidity();
  }
  beforeSave(obj){
   if(!obj['provider']){
    obj['provider'] = [];
   }else{
     let arr : Array<any> = [];
     for(let i=0;i<obj['provider'].length;i++){
      if(obj['provider'][i]['User']){
        arr.push(obj['provider'][i]['User']);
      }
     }
     obj['provider'] = arr;
   }
   if(!obj['specialty']){
    obj['specialty'] = [];
   }
   if(obj['ChargeProcedure'] && obj['ChargeProcedure'].length>0){
    for(let i=0;i<obj['ChargeProcedure'].length;i++){
      let cpt = obj['ChargeProcedure'][i];
      let arr : Array<any> = [];
      if(cpt['modifiersArr'].length>0){
        for(let j=0;j<cpt['modifiersArr'].length;j++){
          cpt['modifiersArr'][j]['modifier_code'] = cpt['modifiersArr'][j]['id'];
          arr.push(cpt['modifiersArr'][j]['id']);
        }
        cpt['cpt_code']['default_modifier'] = arr.join(',');
        cpt['modifiers'] = cpt['cpt_code']['default_modifier'];
      }else{
        cpt['cpt_code']['default_modifier'] = '';
        cpt['modifiers'] = '';
      }
    }
   }else{
    obj['ChargeProcedure'] = [];
   }
   if(!obj['icd_10_codes'] || obj['icd_10_codes'].length<=0){
    obj['icd_10_codes'] = [];
   }
  }
  getESuperBillTemplateSettings(){
    this.specialtiesList = [];
    this.shareData.showHideLoader('show');
    this.billingService.getESuperbillTemplateSettings().subscribe(res=>{
      this.shareData.showHideLoader('hide');

      let response = res['response'];
      if(response.code==0){
        if(response.data){
          this.specialtiesList = response.data['specialties'];
        }
      }else if(response.code==-1){
        this.toasterService.error(response['msg']);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err['message']);
    })
  }
  saveTemplate(){

    this.formSubmitted = true;
    console.log(this.templateForm.getRawValue());
    if(this.templateForm.valid){
      var formObj = Object.assign({},this.templateForm.getRawValue());
      if(formObj['ChargeProcedure'] && formObj['ChargeProcedure'].length<=0 && formObj['icd_10_codes'] && formObj['icd_10_codes'].length<=0){
        this.toasterService.error('Atleast one diagnosis or charge procedure is required');
        return;
      }
      this.beforeSave(formObj);
      this.shareData.showHideLoader('show');
      this.billingService.saveESuperBillTemplate(formObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.closeForm();
          this.toasterService.success(response.msg);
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
  closeForm(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.templateID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/application-setup/eSuperbill-templates']);
  }
  getTemplateData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.Codes = {};
    this.shareData.showHideLoader('show');
    this.billingService.getESuperbillTemplateBYID(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0]?response.data[0]:response.data;
          if(data.all_provider && data.all_specialty){
            data['criteria'] = '1';
          }else if(data.all_provider && !data.all_specialty){
            data['criteria'] = '2';
          }else if(!data.all_provider && data.all_specialty){
            data['criteria'] = '3';
            let arr = [];
            for(let i=0;i<data.providers.length;i++){
              let obj = {'User' : data.providers[i]}
              arr.push(obj);
            }
            data.provider = arr

          }
          this.Codes['ChargeProcedure'] = data['ChargeProcedure']?data['ChargeProcedure'] : [];
          this.formatModifiers(this.Codes['ChargeProcedure']);
          
          console.log('cpt:',this.Codes['ChargeProcedure']);
          this.Codes['icd_10_codes'] = data['icd_10_codes']?data['icd_10_codes'] : [];
          this.templateForm.patchValue(data);
          this.templateForm.get('encounter_type_id').setValue(data['encounter_type_slug']);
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
  formatModifiers(chargeProcedure){
    //This function is used to maintain modifiers json sync between ehr and pms
    if(chargeProcedure.length>0){
      for(let i=0;i<chargeProcedure.length;i++){
        for(let j=0;j<chargeProcedure[i]['modifiersArr'].length;j++){
          if(chargeProcedure[i]['modifiersArr'][j]['modifier_code']){
            chargeProcedure[i]['modifiersArr'][j]['id'] = chargeProcedure[i]['modifiersArr'][j]['modifier_code'];
          }
        }
      }
    }
  }
   /**************************************************
                DENTAL MODULDE STATUS SUBSCRIPTION
    **************************************************/
   isDentalEnabled : boolean = false;
   isdentalEnableSubscription : Subscription;
    setDentalSettings(){
      if(this.isDentalEnabled && !this.form.id.value){
        this.form.type.setValue('1');
        this.form.type.disable();
      }
    }
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
        this.setDentalSettings();
      });
    }
    /******************************************************/
    diagnosisSelected(evt){}
    procedureSelected(evt){}
    getResult(evt){
      console.log('Result:',evt);
      if(evt && evt['ChargeProcedure']){
        this.templateForm.get('ChargeProcedure').setValue(evt['ChargeProcedure']);
      }
      if(evt && evt['icd_10_codes']){
        this.templateForm.get('icd_10_codes').setValue(evt['icd_10_codes']);
      }
    }

    loadAllSpecialities(){
      let queryParams = {
        cache:true
      }
      this.specialtiesList = [];
      this.commonService.getAllSpecialities({params:queryParams}).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.specialtiesList = response.data || [];
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    getVisitTypeUtility() {

      var paramObj = {
        params: {
          response: 'list',
        }
      }
      this.billingService.getVisitType(paramObj).subscribe(res => {
        var response = res['response'];
        if (response.code == 0) {
          this.visitResaonType = response.data;
        } else {
          this.toasterService.error(response.msg);
  
        }
      }, err => {
        this.toasterService.error(err.message);
      });
    }
}
