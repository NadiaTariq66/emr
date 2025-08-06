import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonService, SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Observable, of, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';
import { isArray } from 'util';

@Component({
  selector: 'app-add-hold-charge-rule',
  templateUrl: './add-hold-charge-rule.component.html',
  styleUrls: ['./add-hold-charge-rule.component.css']
})
export class AddHoldChargeRuleComponent implements OnInit {

  formSubmitted : boolean = false;
  modeParamSubscription;
  holdChargeRuleID;
  listSettingFlag = false;
  locationList = [];
  planList = [];
  posList = [];
  providerListing = [];
  renderingProvidersList = [];
  supervisingProvidersList = [];
  isHoldClaimEnabled : boolean = false;

  CPTs$: Observable<any[]>;
  cptLookup$ = new Subject<string>();
  cptLookupLoader = false;
  cptLookupSearchFailed = false;
  isFromIMO = true;
  
   constructor(
      private fb : FormBuilder,
      private settingService : SettingService,
      private toasterService : ToastrService,
      private router : Router,
      private route : ActivatedRoute,
      private shareData : ShareDataService,
      private dateParser : NgbDateParserFormatter,
      private commonService : CommonService,
  
    ) { }
  
    ngOnInit() {
      this.subscribeHoldClaimSubscribtion();
      this.getLocationUtility();
      this.getAllPlans();
      this.getAllProvidersByType('rendering');
      this.getAllProvidersByType('supervising');
      this.getAllProvidersByType();
      this.getPlaceOfServiceUtilities();
      this.loadCPTLookupSearch();

      // Set validators for assign_user_id and note based on isHoldClaimEnabled
      this.setHoldClaimValidators();

      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
        this.holdChargeRuleID = p.get('id') 
        if(this.holdChargeRuleID && this.holdChargeRuleID!=null && this.holdChargeRuleID!=''){
          this.getHoldChargeRuleData(this.holdChargeRuleID);
        }     
      })    
    }
    ngOnDestroy(){
      if(this.modeParamSubscription){
        this.modeParamSubscription.unsubscribe();
      }
      
      if(!this.listSettingFlag){
        this.shareData.clearLocalData('list-setting');
        this.listSettingFlag = false;
      }
      if(this.isholdClaimEnabledSubscription){
        this.isholdClaimEnabledSubscription.unsubscribe();
      }
    }
    holdChargeRuleForm = this.fb.group({
      id : ['' , []],
      name : ['' , [Validators.required]],
      dos_from: [null, []],
      dos_to: [null, []],
      supervising_provider_ids: ['', []],
      rendering_provider_ids: ['', []],
      responsible_plan_ids: ['', []],
      location_ids: ['', []],
      pos_ids: ['', []],
      cpt_codes: ['', []],
      assign_user_id: [null, []],
      note: ['', []],
      is_active : [true , []],
      
    });
   
  
    get form(){
      return this.holdChargeRuleForm.controls;
    }
    beforeSaveHoldChargeRule(obj){
      if(obj.dos_from){
        obj.dos_from = this.dateParser.format(obj.dos_from);
        obj.dos_from = convertDate(obj.dos_from);
      }else{
        obj.dos_from = "";
      }
      if(obj.dos_to){
        obj.dos_to = this.dateParser.format(obj.dos_to);
        obj.dos_to = convertDate(obj.dos_to);
      }else{
        obj.dos_to = "";
      }
      // Convert location_ids array to comma-separated string
      if (Array.isArray(obj.location_ids)) {
        obj.location_ids = obj.location_ids.join(',');
      }
      // Convert responsible_plan_ids array to comma-separated string
      if (Array.isArray(obj.responsible_plan_ids)) {
        obj.responsible_plan_ids = obj.responsible_plan_ids.join(',');
      }
      // Convert rendering_provider_ids array to comma-separated string
      if (Array.isArray(obj.rendering_provider_ids)) {
        obj.rendering_provider_ids = obj.rendering_provider_ids.join(',');
      }
      // Convert supervising_provider_ids array to comma-separated string
      if (Array.isArray(obj.supervising_provider_ids)) {
        obj.supervising_provider_ids = obj.supervising_provider_ids.join(',');
      }
      // Convert pos_ids array to comma-separated string
      if (Array.isArray(obj.pos_ids)) {
        obj.pos_ids = obj.pos_ids.join(',');
      }
      // Convert cpt_codes array to comma-separated string
      if(isArray(obj['cpt_codes']) && obj['cpt_codes'].length>0){
        obj['cpt_codes'] =  obj['cpt_codes'].map(c=> c.id).join(',');
      }
    }
    saveHoldChargeRule(){
      this.formSubmitted = true;
      if(this.holdChargeRuleForm.valid){
        
      var holdChargeRuleObj = Object.assign({},this.holdChargeRuleForm.getRawValue());

      // Check if at least one of the required fields has a value
      const hasAnySelection =
        (Array.isArray(holdChargeRuleObj.location_ids) && holdChargeRuleObj.location_ids.length > 0) ||
        (Array.isArray(holdChargeRuleObj.responsible_plan_ids) && holdChargeRuleObj.responsible_plan_ids.length > 0) ||
        (Array.isArray(holdChargeRuleObj.rendering_provider_ids) && holdChargeRuleObj.rendering_provider_ids.length > 0) ||
        (Array.isArray(holdChargeRuleObj.supervising_provider_ids) && holdChargeRuleObj.supervising_provider_ids.length > 0) ||
        (Array.isArray(holdChargeRuleObj.pos_ids) && holdChargeRuleObj.pos_ids.length > 0) ||
        (Array.isArray(holdChargeRuleObj.cpt_codes) && holdChargeRuleObj.cpt_codes.length > 0) ||
        !!holdChargeRuleObj.dos_from ||
        !!holdChargeRuleObj.dos_to;

        if (!hasAnySelection) {
          this.toasterService.error('Please select at least one value from Location, Plan, Rendering Provider, Supervising Provider, Place of Service, CPT Code, or Date of Service.');
          return;
        }
       
        this.beforeSaveHoldChargeRule(holdChargeRuleObj);
        this.shareData.showHideLoader('show');
        this.settingService.saveHoldChargeRule(holdChargeRuleObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.shareData.showHideLoader('hide');
            this.closeHoldChargeRules();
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
    closeHoldChargeRules(){
      this.listSettingFlag = true;
      var data = this.shareData.getLocalData('list-setting');
      let listSetting = data?data : {};
      listSetting['id'] = this.holdChargeRuleID
      this.shareData.setLocalData('list-setting',listSetting);
      this.router.navigate(['setting/application-setup/hold-charge-rules']);
    }
    getHoldChargeRuleData(id){
      var paramObj = {
        params : {
          id : id
        }
      }
      this.shareData.showHideLoader('show');
      this.settingService.getHoldChargeRulesListing(paramObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          if(response.data){
            var data = response.data[0];
            if(data.dos_from == "0000-00-00"){
              data.dos_from = null;
            }
            if(data.dos_to == "0000-00-00"){
              data.dos_to = null;
            }
            if(data.assign_user_id == "0"){
              data.assign_user_id = null;
            }
            // Convert location_ids from comma-separated string to array
            if (typeof data.location_ids === 'string' && data.location_ids.length > 0) {
              data.location_ids = data.location_ids.split(',');
            } else {
              data.location_ids = [];
            }
            // Convert responsible_plan_ids from comma-separated string to array
            if (typeof data.responsible_plan_ids === 'string' && data.responsible_plan_ids.length > 0) {
              data.responsible_plan_ids = data.responsible_plan_ids.split(',');
            } else {
              data.responsible_plan_ids = [];
            }
            // Convert rendering_provider_ids from comma-separated string to array
            if (typeof data.rendering_provider_ids === 'string' && data.rendering_provider_ids.length > 0) {
              data.rendering_provider_ids = data.rendering_provider_ids.split(',');
            } else {
              data.rendering_provider_ids = [];
            }
            // Convert supervising_provider_ids from comma-separated string to array
            if (typeof data.supervising_provider_ids === 'string' && data.supervising_provider_ids.length > 0) {
              data.supervising_provider_ids = data.supervising_provider_ids.split(',');
            } else {
              data.supervising_provider_ids = [];
            }
            // Convert pos_ids from comma-separated string to array
            if (typeof data.pos_ids === 'string' && data.pos_ids.length > 0) {
              data.pos_ids = data.pos_ids.split(',');
            } else {
              data.pos_ids = [];
            }
            // Convert cpt_codes from comma-separated string to array of objects
            if (typeof data.cpt_codes === 'string' && data.cpt_codes.length > 0) {
              data.cpt_codes = data.cpt_codes.split(',').map(code => ({ id: code.trim() }));
            } else {
              data.cpt_codes = [];
            }
           data.dos_from =this.dateParser.parse(data.dos_from);
           data.dos_to =this.dateParser.parse(data.dos_to);
            this.holdChargeRuleForm.patchValue(data);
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
    
  /**************************************************
            HOLD CLAIM STATUS SUBSCRIPTION
  **************************************************/

  isholdClaimEnabledSubscription : Subscription;
  subscribeHoldClaimSubscribtion(){
    this.isholdClaimEnabledSubscription = this.shareData.adminBillingSetting$.subscribe(obj=>{
      if(obj){
        this.isHoldClaimEnabled = obj['is_hold_claim_assignment']?obj['is_hold_claim_assignment']:false;
        this.setHoldClaimValidators();
      }
    })
  }
  
  setHoldClaimValidators() {
    if (this.isHoldClaimEnabled) {
      this.holdChargeRuleForm.get('assign_user_id').setValidators([Validators.required]);
      this.holdChargeRuleForm.get('note').setValidators([Validators.required]);
    } else {
      this.holdChargeRuleForm.get('assign_user_id').clearValidators();
      this.holdChargeRuleForm.get('note').clearValidators();
    }
    this.holdChargeRuleForm.get('assign_user_id').updateValueAndValidity();
    this.holdChargeRuleForm.get('note').updateValueAndValidity();
  }

  getLocationUtility() {
    var paramObj = {
      params: {
        response: 'list',
        all : true,
      }
    }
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
  getAllPlans() {
    var paramObj = {
      params: {
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all',
        role: 1,
        all: true
      }
    }
    this.settingService.insurancePlanLookup(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.planList = response.data;
      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  getAllProvidersByType(providerType=''){
    let queryParams:any = {
          params:{
            provider_type : providerType,
            role: 1,
            ipms: true,
            keyword_search: 1
          }
      }
      if(providerType=='rendering'){
          queryParams.params['all'] = true;
      }
      if(!providerType){
          queryParams = {
            params:{
             cache : true,
            }
          };
      }
      this.settingService.getAllProviders('rendering',queryParams).subscribe(res=>{
      if(res['response']['code']==0){
        if(providerType=='rendering'){
          this.renderingProvidersList = res['response']['data'];
        }else if(providerType=='supervising'){
          this.supervisingProvidersList = res['response']['data'];
        }else{
          const cleanedData =res['response']['data'].map(item => {
          if (item.User && item.User.name) {
            item.User.name = this.removePrefix(item.User.name);
          }
          return item;
          });
          this.providerListing = cleanedData;
        }
      }
      },err=>{
      });
  }
  removePrefix(name: string): string {
    const prefixes = ['Mr ', 'Mr. ', 'Ms ', 'Ms. ', 'Mrs ', 'Mrs. ', 'Miss ', 'Miss. '];
    for (let prefix of prefixes) {
      if (name.startsWith(prefix)) {
        return name.substring(prefix.length);
      }
    }
    return name;
  }
  getPlaceOfServiceUtilities(){
    var paramObj = {params : {cache : true}};
    this.posList = [];
    this.settingService.getPosCodeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.posList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  loadCPTLookupSearch(){
    this.CPTs$ =  this.cptLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getCPTCodeList(term)
      )
    )
  }
  getCPTCodeList(key){
    if(key){
      if(key.length>=3){
        this.cptLookupLoader = true
        let practice_id = localStorage.getItem('current_practice_id');
        if(practice_id == '67'){
          this.isFromIMO = false;
        }
        let queryParams:any = {
          keyword : key,
          is_imo : this.isFromIMO,
        }
        var result = this.settingService.getProcedureLookup({params:queryParams},true);
        return result.pipe(
          tap((res) => {
            this.cptLookupSearchFailed = false;
            this.cptLookupLoader = false;
            return res;
          }),
          catchError(() => {
            this.cptLookupSearchFailed = true;
            this.cptLookupLoader = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onFocusOutCPT(selectRef : NgSelectComponent){

  let control:any = this.holdChargeRuleForm.get('cpt_codes');
  if(control.value){
    if(
      (isArray(control.value) ||  
      typeof control.value == 'undefined') &&
      control.dirty
    ){
      this.cptLookupLoader = false;
      this.cptLookup$.next(null);
      selectRef.filterValue = null;
    }
  }else{
    control.reset();
    this.cptLookupLoader = false;
    this.cptLookup$.next(null);
    selectRef.filterValue = null;
  }
  
}
onChangeCPT(){
  this.cptLookup$.next(null);
}
providerLookupTagsTooltip(items){
  return items.slice(1)
    .map(item => (item && item.User && item.User.name ? item.User.name : ''))
    .filter(name => name)
    .join(', ');
}

lookupTagsTooltip(items) {
  return items.slice(1)
    .map(item => (item && (item.name || item.title) ? (item.name || item.title) : ''))
    .filter(val => val)
    .join(', ');
}
  
}
