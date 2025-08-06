import { Component, OnInit, ViewChild, OnDestroy, ElementRef, TemplateRef, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, Validators, FormArray, FormControl, FormGroup } from '@angular/forms';
import { SettingService, ShareDataService, CommonService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter, NgbTypeahead, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Subject, forkJoin, Subscription } from 'rxjs';
import { NoWhitespaceValidator} from 'src/app/shared/components/validators/custom-validator';
import { convertDate } from 'src/app/shared/common/common-lib';
import { FeeSchedule } from 'src/app/shared/models/FeeSchedule/FeeSchedule';
import * as XLSX from '@e965/xlsx';
import { pagination_setting } from 'src/environments/environment';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { delay } from 'rxjs/operators';
import { formatDate } from '@angular/common';
import { SharedCptChargeRowComponent } from '../shared-cpt-charge-row/shared-cpt-charge-row.component';


@Component({
  selector: 'app-add-fee-schedule',
  templateUrl: './add-fee-schedule.component.html',
  styleUrls: ['./add-fee-schedule.component.css']
})
export class AddFeeScheduleComponent implements OnInit,OnDestroy {

  formSubmitted : boolean = false;
  urlSubscription;
  modeParamSubscription;
  cptChargeSubscriber;
  feeScheduleID = '';
  popupSettings:any = {
    view:'popup'
  }
  @Input('feeSchedulePopupSettings') feeSchedulePopupSettings: any = { view: 'template' };
  @Output('feeScheduleUpdated') feeScheduleUpdated = new EventEmitter<any>();
  @Input('isOpenFromPlanSettings')  isOpenFromPlanSettings:boolean = false;
  updatedLocation = null;
  updatedProcedure = null;
  providerSubscription;
  // pid = localStorage.getItem('pid');
  @ViewChild('routeLookup') routeLookup: NgbTypeahead;
  routeLookupFocus$ = new Subject<string>();
  routeLookupClick$ = new Subject<string>();
  showZipLoader:boolean = false;
  showCPTCodeLoader : Array<any>= [false];
  showNewCPTCodeLoader : Array<any>= [false];
  showErrorCPTCodeLoader : Array<any>= [false];
  modifierList = [];
  @ViewChild('cptCodeLookup') cptCodeLookup: NgbTypeahead;
  cptCodeLookupFocus$ = new Subject<string>();
  cptCodeLookupClick$ = new Subject<string>();
  cptCodeList = [];
  rowSubmitted : Array <boolean> = [];
  cIndex = -1;
  feeScheduleList = [];
  importCPTArr : any = [];
  importedCPTArr : Array<any> = [];
  activeModal;
  btnQuickLinksStatus : boolean = false;
  cptSubscription;
  listSettingFlag = false;
  @ViewChild(SharedCptChargeRowComponent ) fee_schedule_charge_procedure: SharedCptChargeRowComponent ;
  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,

    currentPage:1,
    collectionSize:0
  }
  allFeeScheduleList = [];
  importedFeeScheduleList = [];
  feeScheduleErrorList = [];
  modelRef;
  isSelfPay : boolean = false;
  isTier : boolean = false;
  @ViewChild('feeScheduleErrorPopup') feeScheduleErrorPopup : TemplateRef<any>;
  @ViewChild('importedFeeScheduleListPopup') importedFeeScheduleListPopup : TemplateRef<any>;
  @Input('IsViewOnly') IsViewOnly = false;
  current_practice = localStorage.getItem('current_practice_id');
  isDental:boolean = false;
  locationList = [];
  selectedLocations = [];
  providersList = [];
  selectedProviders = [];
  planList = [];
  selectedPlans = [];
  locationModalRef:NgbModalRef;
  providerModalRef:NgbModalRef;
  planModalRef:NgbModalRef;
    constructor(
      private fb : FormBuilder,
      private settingService : SettingService,
      private toasterService : ToastrService,
      private router : Router,
      private route : ActivatedRoute,
      private shareData : ShareDataService,
      private commonService : CommonService,
      private modalService : NgbModal,
      private dateParser : NgbDateParserFormatter,

    ) { 
    }

    ngOnInit() {
      this.getLocationUtility();
      this.getAllProviders();
      this.getAllPlans();
      this.pagination.limit = 5;
      var feeScheduleObj = new FeeSchedule();
      this.feeScheduleForm.patchValue(feeScheduleObj);
      if (this.feeSchedulePopupSettings && this.feeSchedulePopupSettings['view'] == 'popup') {
        this.feeScheduleID = '';
        if (this.feeSchedulePopupSettings && this.feeSchedulePopupSettings['id']) {
          this.feeScheduleID = this.feeSchedulePopupSettings['id'];
        }
        this.isTier = this.feeSchedulePopupSettings['isTier']?true:false;
        this.form.type.setValue(this.isTier ? 'Tier' : 'Standard');
        this.form.is_dental.setValue(this.feeSchedulePopupSettings['isDental']?true:false);
        this.form.is_tier.setValue(this.isTier);
      } else {
          this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
            this.feeScheduleID = p.get('id');
            this.form.is_dental.setValue(p.get('isDental') == 'true' ? true : false);
            this.isTier = p.get('isTier') == 'true' ? true : false;
            this.form.is_tier.setValue(this.isTier);
            this.form.type.setValue(this.isTier ? 'Tier' : 'Standard');
        });
      }
      if(this.feeScheduleID && this.feeScheduleID!=null && this.feeScheduleID!=''){
        this.createNewCPTForm();
        this.getFeeScheduleData(this.feeScheduleID);
      }else{
        this.feeScheduleID = "";
      }
      this.tierFeeScheduleFormValidation(this.form.is_tier.value);
    //this.detectProviderChanges();
    
    // this.uniqueCptCharge();
    this.subscribeDentalPracticeStatus();
    if (this.current_practice == '102' || this.current_practice == '111' || this.current_practice == '1237'){
      // Add new form controls for MD, NP, and LCSW expected fee percentages
    this.feeScheduleForm.addControl('md_expected_fee_percentage', new FormControl('', []));
    this.feeScheduleForm.addControl('np_expected_fee_percentage', new FormControl('', []));
    this.feeScheduleForm.addControl('lcsw_expected_fee_percentage', new FormControl('', []));

    // Update CPT form array to include new fields for MD, NP, and LCSW expected fees
    (this.feeScheduleForm.get('CptsInfo') as FormArray).controls.forEach((row: FormGroup) => {
      row.addControl('md_expected_fee', new FormControl('', []));
      row.addControl('np_expected_fee', new FormControl('', []));
      row.addControl('lcsw_expected_fee', new FormControl('', []));
    });

    (this.feeScheduleForm.get('newCptsInfo') as FormArray).controls.forEach((row: FormGroup) => {
      row.addControl('md_expected_fee', new FormControl('', []));
      row.addControl('np_expected_fee', new FormControl('', []));
      row.addControl('lcsw_expected_fee', new FormControl('', []));
    });

    // Subscribe to changes in MD, NP, and LCSW expected fee percentages
    this.feeScheduleForm.get('md_expected_fee_percentage').valueChanges.subscribe((percentage) => {
      this.recalculateProviderExpectedFees('md_expected_fee', percentage);
    });
    this.feeScheduleForm.get('np_expected_fee_percentage').valueChanges.subscribe((percentage) => {
      this.recalculateProviderExpectedFees('np_expected_fee', percentage);
    });
    this.feeScheduleForm.get('lcsw_expected_fee_percentage').valueChanges.subscribe((percentage) => {
      this.recalculateProviderExpectedFees('lcsw_expected_fee', percentage);
    });
    }
  }
  createNewCPTForm(){
    let formArr = this.feeScheduleForm.get('newCptsInfo') as FormArray;
    formArr.push(this.fb.group({
      id : ['',[]],
      fee_schedule_id: [this.feeScheduleID,[]],
      procedure_code : ['',[]],
      procedure_name : [null,[Validators.required]],
      pseudo_code : ['',[]],
    }))
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    if(this.urlSubscription){
      this.urlSubscription.unsubscribe();
    }
    if(this.providerSubscription){
      this.providerSubscription.unsubscribe();
    }
    if(this.cptChargeSubscriber){
      this.cptChargeSubscriber.unsubscribe();
    }
    if(this.cptSubscription){
      this.cptSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('fs-list-setting');
      this.listSettingFlag = false;
    }
    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }
  }
 
  feeScheduleForm = this.fb.group({
    id : ['' , []],
    name : ['' , [Validators.required,NoWhitespaceValidator()]],
    effective_start_date : ['' , [Validators.required,NoWhitespaceValidator()]],
    effective_end_date : ['' , []],
   
    location_id : ['' , []],
    location_name : ['' , []],
   
    provider_id : ['' , []],
    provider_name : ['' , []],
    
    plan_id : ['' , []],
    plan_name : ['' , []],
  
    is_tier : [false , []],
    tier_charge1 : ['' , []],
    tier_charge2 : ['' , []],
    tier_charge3 : ['' , []],
    
    comments : ['' , []],
    CptsInfo : this.fb.array([
        this.fb.group({
      id : ['',[]],
      fee_schedule_id: [this.feeScheduleID,[]],
      procedure_code : ['',[]],
      procedure_name : [null,[Validators.required]],
      pseudo_code : ['',[]],
    })
    ]
      ),
   
    is_active : ['' , []],
    is_dental : [false , []],
    errorCptsInfo : this.fb.array([]),
    newCptsInfo : this.fb.array([]),
    importCptsInfo : this.fb.array([]),
    type : ['' , []],
  })
  get form(){
    return this.feeScheduleForm.controls;
  }
  beforeSaveFeeSchedule(obj){
    if(obj.active==true){
      obj.active = "true"
    }else if(obj.active==false){
      obj.active = "false"
    }
    if(obj.CptsInfo && !this.form.is_tier.value){
      for(let i=0; i < obj.CptsInfo.length; i++ ){
        var modType = typeof obj.CptsInfo[i].modifier;
        if(modType=="string"){
          obj.CptsInfo[i].modifier = obj.CptsInfo[i].modifier.split(',');
        }
        var modifierArr = [];

        for(let j=0; j < obj.CptsInfo[i].modifier.length; j++ ){
        
            if( obj.CptsInfo[i].modifier[j].id){
              modifierArr.push(obj.CptsInfo[i].modifier[j].id );
    
            }else{
              modifierArr.push(obj.CptsInfo[i].modifier[j]);
    
            }
    
        }
        obj.CptsInfo[i].modifier = modifierArr.toString();

        if(obj.CptsInfo[i].effective_start_date){
          obj.CptsInfo[i].effective_start_date = this.dateParser.format(obj.CptsInfo[i].effective_start_date);
          obj.CptsInfo[i].effective_start_date = convertDate(obj.CptsInfo[i].effective_start_date);
        }else{
          obj.CptsInfo[i].effective_start_date = null;
        }
        if(obj.CptsInfo[i].effective_end_date){
          obj.CptsInfo[i].effective_end_date = this.dateParser.format(obj.CptsInfo[i].effective_end_date);
          obj.CptsInfo[i].effective_end_date = convertDate(obj.CptsInfo[i].effective_end_date);
        }else{
          obj.CptsInfo[i].effective_end_date = null;
        }
        
      }
    }
    
    if(obj.effective_start_date){
      obj.effective_start_date = this.dateParser.format(obj.effective_start_date);
      obj.effective_start_date = convertDate(obj.effective_start_date);
    }else{
      obj.effective_start_date = "";
    }
    if(obj.effective_end_date){
      obj.effective_end_date = this.dateParser.format(obj.effective_end_date);
      obj.effective_end_date = convertDate(obj.effective_end_date);
    }else{
      obj.effective_end_date = "";
    }
    this.selectedPlans = this.selectedPlans.filter(item => obj.plan_id.includes(item.plan_id.toString()) || item.id);
    if(this.isSelfPay || obj.plan_id.length == 0){
      if(this.selectedPlans.length > 0){
        this.selectedPlans.forEach(item => {
          if((this.isSelfPay && item.plan_id ==-1) || (!this.isSelfPay && item.plan_id.toLowerCase() == 'all')){
            item.is_deleted = false;
          }else{
            item.is_deleted = true;
          }
        });
      }
      if(!this.isSelfPay && !this.selectedPlans.find(item => item.plan_id.toLowerCase() == 'all')){
        this.selectedPlans.push({id:'',plan_id:'all',is_deleted:false});
      }
    }else{
      let plan_ids = obj.plan_id;
      this.selectedPlans.forEach(item => {
      if(plan_ids.includes(item.plan_id.toString())) {
          item.is_deleted = false;
      } else {
          item.is_deleted = true;
      }
      });
    }
    obj['AdminFeeSchedulePlan'] = this.selectedPlans;
    delete obj['plan_id'];
    this.selectedLocations = this.selectedLocations.filter(item => obj.location_id.includes(item.location_id.toString()) || item.id);
    if(obj.location_id.length == 0){
      if(this.selectedLocations.length > 0){
        this.selectedLocations.forEach(item => {
          if(item.location_id.toLowerCase() == 'all'){
            item.is_deleted = false;
          }else{
            item.is_deleted = true;
          }
        });
      }
      if(!this.selectedLocations.find(item => item.location_id.toLowerCase() == 'all')){
        this.selectedLocations.push({id:'',location_id:'all',is_deleted:false});
      }
    }else{
      let location_ids = obj.location_id;
      this.selectedLocations.forEach(item => {
      if(location_ids.includes(item.location_id.toString())) {
          item.is_deleted = false;
      } else {
          item.is_deleted = true;
      }
   });
    }
    obj['AdminFeeScheduleLocation'] = this.selectedLocations;
    delete obj['location_id'];
    this.selectedProviders = this.selectedProviders.filter(item => obj.provider_id.includes(item.rendering_provider_id.toString()) || item.id);
    if(obj.provider_id.length == 0){
      if(this.selectedProviders.length > 0){
        this.selectedProviders.forEach(item => {
          if(item.rendering_provider_id.toLowerCase() == 'all'){
            item.is_deleted = false;
          }else{
            item.is_deleted = true;
          }
        });
      }
      if(!this.selectedProviders.find(item => item.rendering_provider_id.toLowerCase() == 'all')){
        this.selectedProviders.push({id:'',rendering_provider_id:'all',is_deleted:false});
      }
    }else{
      let provider_ids = obj.provider_id;
      this.selectedProviders.forEach(item => {
      if(provider_ids.includes(item.rendering_provider_id.toString())) {
          item.is_deleted = false;
      } else {
          item.is_deleted = true;
      }
      });
    }
    obj['AdminFeeScheduleRenderingProvider'] = this.selectedProviders;
    delete obj['provider_id'];
    if(this.isSelfPay && !this.selectedPlans.find(item => item.plan_id == '-1')){
      this.selectedPlans.push({id:'',plan_id:'-1',is_deleted:false});
      obj['AdminFeeSchedulePlan'] = this.selectedPlans;
    }
    if(!this.form.is_tier.value) {
      delete obj.tier_charge1;
      delete obj.tier_charge2;
      delete obj.tier_charge3;
    }
    delete obj.type;
  }
  
  saveFeeSchedule(feeScheduleObj){
    this.formSubmitted = true;
    this.feeScheduleErrorList = [];
    // if(this.feeScheduleForm.valid){
      this.beforeSaveFeeSchedule(feeScheduleObj);
      console.log('FeeObj:',feeScheduleObj);
      if(this.planErrorMessage){
        return;
      }
      if(feeScheduleObj.effective_end_date && formatDate(feeScheduleObj.effective_end_date,'yyyy-MM-dd','en_US') < formatDate(new Date(),'yyyy-MM-dd','en_US')){
        this.toasterService.info("The Fee Schedule Effective End date must be later than today's date.");
        this.formSubmitted = false;
        return;
      }
      this.shareData.showHideLoader('show');
      if(this.modelRef){
        this.modelRef.close();
      }
      this.settingService.saveFeeSchedule(feeScheduleObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.formSubmitted = false;
          if (this.feeSchedulePopupSettings && this.feeSchedulePopupSettings['view'] == 'popup') {
            this.feeScheduleUpdated.emit({
              id: response.data.AdminFeeSchedule['id'],
              updated_name : response.data.AdminFeeSchedule['name']
            });
            this.feeSchedulePopupSettings.modalAdd.close();
          }else{
          if(this.feeScheduleID){
            this.feeScheduleForm.reset();
            this.form.is_tier.setValue(this.isTier);
            this.getFeeScheduleData(this.feeScheduleID);
          }else{
            if(this.form.is_tier.value)
                this.router.navigate(['/setting/payment-setup/edit-fee-schedule'], { queryParams: { id: response.data.AdminFeeSchedule.id,isTier:true } });
            else
                this.router.navigate(['/setting/payment-setup/edit-fee-schedule'], { queryParams: { id: response.data.AdminFeeSchedule.id } });
          }
        }
          this.toasterService.success(response.msg);
        }else if(response.code==1){
          this.shareData.showHideLoader('hide');
          this.toasterService.info(response.msg);
          if(response.data && response.data.length>0){
            if(!this.form.is_tier.value){
              for(let i=0;i<response.data.length;i++){
                if(response.data[i].effective_end_date == "0000-00-00"){
                  response.data[i].effective_end_date = null;
                }
                if(response.data[i].effective_start_date == "0000-00-00"){
                  response.data[i].effective_start_date = null;
                }
                response.data[i].effective_end_date =this.dateParser.parse(response.data[i].effective_end_date);
                response.data[i].effective_start_date =this.dateParser.parse(response.data[i].effective_start_date);
               }
            }
            this.feeScheduleErrorList = response.data;
            this.modelRef = this.modalService.open(this.feeScheduleErrorPopup,{size:'lg',keyboard:false,backdrop : 'static'});
          }else{
            this.formSubmitted = false;
          }
        }else if(response.code==-1){
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    // }else{
    //   console.log('Fee Schedule:',this.feeScheduleForm);
    //   console.log('Fee Schedule Form:',this.feeScheduleForm.value);
    // }
  }
  planErrorMessage : boolean = false;
  closeFeeSchedule(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('fs-list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.feeScheduleID
    this.shareData.setLocalData('fs-list-setting',listSetting);
    if(this.IsViewOnly) {
      if(this.isDentalEnabled && this.form.is_dental.value){
        this.router.navigate(['billing/fee-schedules/dental']);
      }
      else if(this.isDentalEnabled && !this.form.is_dental.value){
        this.router.navigate(['billing/fee-schedules/professional']);
      }
      else {
        this.router.navigate(['billing/fee-schedules']);
      }
    }else {
      if(this.isDentalEnabled && this.form.is_dental.value){
        this.router.navigate(['setting/payment-setup/fee-schedules/dental']);
      }
      else if(this.isDentalEnabled && !this.form.is_dental.value){
        this.router.navigate(['setting/payment-setup/fee-schedules/professional']);
      }
      else {
        this.router.navigate(['setting/payment-setup/fee-schedules']);
      }
    }
  }
  getFeeScheduleData(id){
    var paramObj = {
      params : {
        id : id,
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getFeeScheduleListing(paramObj).subscribe(res=>{

      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var feeData = response.data['AdminFeeSchedule'];
          var cptData = response.data['AdminFeeScheduleCptCode'];
          var feeScheduleLocationData = response.data['AdminFeeScheduleLocation'];
          var feeScheduleProviderData = response.data['AdminFeeScheduleRenderingProvider'];
          var feeSchedulePlanData = response.data['AdminFeeSchedulePlan'];
           if(feeData){
            var feeObj = new FeeSchedule();
            this.feeScheduleForm.patchValue(feeObj);
            // if(feeData['plan_id'] == '-1'){
            //   feeData['plan_id'] = '';
            //   this.isSelfPay = true;
            //   this.onChangeSelfPay();
            // }
            feeObj = new FeeSchedule(
              feeData.id,
              feeData.location_id,
              feeData.plan_id,
              feeData.provider_id,
              feeData.name,
              feeData.effective_end_date,
              feeData.effective_start_date,
              feeData.is_active,
              feeData.comments,
              feeData.is_dental,
              feeData.is_tier,
              feeData.tier_charge1,
              feeData.tier_charge2,
              feeData.tier_charge3,
              feeData.is_tier ? 'Tier' : 'Standard',
              feeData.md_expected_fee_percentage,
              feeData.np_expected_fee_percentage,
              feeData.lcsw_expected_fee_percentage,
            );
            // if(feeObj.plan_id==""||feeObj.plan_id=="0"){
            //   feeObj.plan_id = "all"
            // }
            // if(feeObj.location_id==""||feeObj.location_id=="0"){
            //   feeObj.location_id = "all"
            // }
            // if(feeObj.provider_id==""||feeObj.provider_id=="0"){
            //   feeObj.provider_id = "all"
            // }
            if(feeObj.effective_end_date == "0000-00-00"){
              feeObj.effective_end_date = null;
            }
            if(feeObj.effective_start_date == "0000-00-00"){
              feeObj.effective_start_date = null;
            }
           feeObj.effective_end_date =this.dateParser.parse(feeObj.effective_end_date);
           feeObj.effective_start_date =this.dateParser.parse(feeObj.effective_start_date);
           this.feeScheduleForm.patchValue(feeObj);
           if(!this.form.is_tier.value){
            this.setEffectiveDatesLimitWrapper();
           }
           console.log('FEEEE:',feeObj);
           }
          if(feeScheduleLocationData && feeScheduleLocationData.length > 0){
            this.selectedLocations = feeScheduleLocationData.map(({ id, location_id }) => ({ id, location_id }));
            let location_id = feeScheduleLocationData.map(obj => obj.location_id);
            if(location_id[0].toLowerCase() == 'all'){
              this.form.location_id.setValue([]);
            }else{
              this.form.location_id.setValue(location_id);
            }
          }else{
            this.selectedLocations = [];
          }
          if(feeScheduleProviderData && feeScheduleProviderData.length > 0){
            this.selectedProviders = feeScheduleProviderData.map(({ id, rendering_provider_id }) => ({ id, rendering_provider_id }));
            let provider_id = feeScheduleProviderData.map(obj => obj.rendering_provider_id);
            if(provider_id[0].toLowerCase() == 'all'){
              this.form.provider_id.setValue([]);
            }else{
              this.form.provider_id.setValue(provider_id);
            }
          }else{
            this.selectedProviders = [];
          }
          if(feeSchedulePlanData && feeSchedulePlanData.length > 0){
            this.selectedPlans = feeSchedulePlanData.map(({ id, plan_id }) => ({ id, plan_id }));
            let plan_id = feeSchedulePlanData.map(obj => obj.plan_id);
            if(plan_id == '-1'){
              this.form.plan_id.setValue([]);
              this.isSelfPay = true;
              this.onChangeSelfPay();
            }else if(plan_id[0].toLowerCase() == 'all'){
              this.form.plan_id.setValue([]);
            }else{
              this.form.plan_id.setValue(plan_id);
            }
          }else{
            this.planErrorMessage = true;
            this.selectedPlans = [];
          }
           if(cptData){
            if(!this.form.is_tier.value){
              for(let i=0;i<cptData.length;i++){
                if(cptData[i].effective_end_date == "0000-00-00"){
                  cptData[i].effective_end_date = null;
                }
                if(cptData[i].effective_start_date == "0000-00-00"){
                  cptData[i].effective_start_date = null;
                }
                cptData[i].effective_end_date =this.dateParser.parse(cptData[i].effective_end_date);
                cptData[i].effective_start_date =this.dateParser.parse(cptData[i].effective_start_date);
               }
            }
            this.allFeeScheduleList = cptData;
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
  // getSelectedPlan(event){
  //   let plan_id = event.plan_id?event.plan_id : event;
  //   this.feeScheduleForm.get('plan_id').setValue(plan_id);
  // }
  // getSelectedLocation(event){
  //   this.feeScheduleForm.get('location_id').setValue(event);
  // }
  // openEditPlan(editPlanRef){
  //   this.popupSettings.plan = this.feeScheduleForm.get('plan_id').value;
  //   this.popupSettings.modal = this.modalService.open(editPlanRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
  //   this.popupSettings.modal.result.then(popupRes=>{

  //   });
  // }
  // openLocation(editLocationRef){
  //   this.popupSettings.location = this.feeScheduleForm.get('location_id').value;
  //   this.popupSettings.modal = this.modalService.open(editLocationRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
  //   this.popupSettings.modal.result.then(popupRes=>{
  //   });
  // }
    // planAdded(){
    //   this.popupSettings.modal.close('plan_added');
    // }
    // locationAdded(event){
    //   this.popupSettings.modal.close('location_added');
    //   if(event){
    //     if(event.Location){

    //       this.updatedLocation = event.Location;
    //     }
    //   }
    // }

    /*****************************Rendering Provider Control Functionality*****************************/
    // detectProviderChanges(){
    //   this.providerSubscription = this.feeScheduleForm.get('provider_name').valueChanges.subscribe(change=>{
        
    //     this.checkProviderModel(change,'provider_id');
    //   });
    // }
    // checkProviderModel(change,type){
    //   if(!change || change == ''){
    //     this.feeScheduleForm.controls[type].reset('');
    //   }else {
    //     let id,name;
    //     if(change.id){
    //       id = change.id;
    //     }else if(change.User){
    //       id = change.User.id;
    //     }
    //     if(id){
    //       this.feeScheduleForm.controls[type].setValue(id);
    //     }
    //   }
    // }
    // openEditProvider(content,name){
    //   let id = this.feeScheduleForm.controls[name].value;
    //   this.popupSettings.user = id; 
    //   this.popupSettings.input = name;
    //   this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
    // }
    // popupUserAdded(event){
    //   if(event.data.input){
    //     let input = event.data.input;
    //     this.feeScheduleForm.controls[input].setValue(event.data.userObj.id);
    //     this.feeScheduleForm.controls['provider_name'].setValue(event.data.userObj.name);
    //   }
    // }
    /**************************************** IMPORT FEE SCHEDULE ************************************************/
        
        importFeeSchedule(popupRef){
          let nameStatus = this.feeScheduleForm.get('name').status;
          let effectiveStartDateStatus = this.feeScheduleForm.get('effective_start_date').status;
          if(nameStatus == 'VALID' && effectiveStartDateStatus=='VALID'){
            this.importFeeScheduleForm.get('column_head').setValue('true');              
            this.importFeeScheduleForm.get('file_name').disable();     
            this.activeModal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
            this.activeModal.result.then(resp=>{
              console.log('Close Modal:',resp);
              if(resp=='close'){
                this.importFeeScheduleForm.get('file_name').reset();    
                this.importFeeScheduleForm.get('cpt_charge_file').reset();
                this.importFeeScheduleForm.get('cpt_charge_file').clearValidators();
                this.importFeeScheduleForm.get('cpt_charge_file').updateValueAndValidity();         
              }
            });
          }else{
            this.toasterService.error('Please enter Fee Schedule name & Effective dates first to continue.');
          }
        }
        importFeeScheduleForm = this.fb.group({
          file_name : ['',[]],
          column_head : [true,[]],
          cpt_charge_file : ['',[]],
        });
        
        getFeeScheduleFile(event){
          if(event.target.files && event.target.files.length!=0){
            var file : File = event.target.files[0];
            var extension = file.name.split('.').pop();
            var supportedFileNames = ['xlsx'];
            if(supportedFileNames.indexOf(extension.toLowerCase())>-1){
              this.importFeeScheduleForm.get('file_name').setValue(file.name);
              this.importFeeScheduleForm.get('cpt_charge_file').setValue(file);
            }else{
              this.importFeeScheduleForm.get('cpt_charge_file').setValue('');
            }
          }
        }
        uploadExcelFile(){
          var file = this.importFeeScheduleForm.get('cpt_charge_file').value;
          if(file){
            this.importFeeScheduleForm.get('cpt_charge_file').clearValidators();
            this.importFeeScheduleForm.get('cpt_charge_file').updateValueAndValidity();
            const reader: FileReader = new FileReader();
            reader.readAsBinaryString(file);
            reader.onload = (e: any) => {
              /* read workbook */
              const bstr: string = e.target.result;
              const wb: XLSX.WorkBook = XLSX.read(bstr, {type: 'binary'});
             
              /* grab first sheet */
              const wsname: string = wb.SheetNames[0];
              const ws: XLSX.WorkSheet = wb.Sheets[wsname];
              var sheet = <XLSX.AOA2SheetOpts>(XLSX.utils.sheet_to_json(ws, {header: 1}));
              if(sheet){
                
                let headColumn = this.importFeeScheduleForm.get('column_head').value;

                headColumn = (headColumn=="true"||headColumn==true)
                let skipHeadRow : boolean = false;

                if(headColumn==true){
                 skipHeadRow= true;
                  
                }
               /************************************************************
                 CPT Indexed array is use to check if cpt not exist in system
                 then skip that cpt during import.
               /*************************************************************/
               let cptIndexedArr : Array<any> = [];
               this.shareData.showHideLoader('show');
               let invalidCPT : Boolean = false;
               var invalidCPTRow = 1;
               for(let row in sheet){
                 if(skipHeadRow){
                   invalidCPTRow++;
                   skipHeadRow = false;
                   continue;
                 }
                //Empty Rows in excel file should not be checked
                if(sheet[row] && sheet[row].length<=0){
                  continue;
                }
                 let sheetCPTIndex : string = sheet[row][0];
                 sheetCPTIndex = sheetCPTIndex.toString().trim();
                 if(cptIndexedArr[sheetCPTIndex]){
                   cptIndexedArr[sheetCPTIndex].push(row);
                 }else{
                   var cpt = sheetCPTIndex;
                   if(cpt){
                    let cptStr : string = cpt.toString();
                    cpt = cptStr.trim();
                    if(cpt.length!=5){
                      invalidCPT = true;
                      break;
                    }
                    var arr : Array<any> = [];
                    cptIndexedArr[sheetCPTIndex] = arr;
                    cptIndexedArr[sheetCPTIndex].push(row);
                   }else{
                    invalidCPT = true;
                    break;
                   }
                 }
                 invalidCPTRow++;
               }
               let observableList : Array<any> = [];
              for(let i in cptIndexedArr){
                var paramObj = {params : {keyword : i}}
                observableList.push(this.settingService.getProcedureLookup(paramObj));
               }
               /*************Fork Join is used to combine API calls***************** */
               var apiError : Boolean = false;
               if(observableList.length!=0){
                 if(invalidCPT==false){
                   forkJoin(observableList).subscribe(res=>{
                       var count = 0;
                       var cptDescriptionArr : Array<any> = [];

                    for(let index in cptIndexedArr){
                       if(res[count]){
                        var response = res[count]['response'];
                        if(response.code==0){
                          if(response.data.length==0){
                            for(let i=0;i<cptIndexedArr[index].length;i++){
                              delete sheet[cptIndexedArr[index][i]]
                            }
                          }else{
                            if(cptDescriptionArr[index]){
                            }else{
                              cptDescriptionArr[index] = response.data[0].name;
                            }
                          }
                          }else if(response.code==1){
                            this.toasterService.info(response.msg);
                            apiError = true;
                          }else if(response.code==-1){
                            this.toasterService.error(response.msg);
                            apiError = true;
                          }
                        count++;
                      }
                     };
                     if(apiError==false){
                       skipHeadRow = false;
                       if(headColumn==true){
                         skipHeadRow= true;
                       }
                       this.importCPTArr = [];
                       let fileError : boolean = false;
                       for(let row in sheet){
                         if(skipHeadRow==true){
                           skipHeadRow = false;
                           continue;
                         }
                         //Empty Rows in excel file should not be checked
                         if(sheet[row] && sheet[row].length<=0){
                           continue;
                         }
                         let sheetCPTIndex : string = sheet[row][0];
                         sheetCPTIndex = sheetCPTIndex.toString().trim();
                             var obj = {};
                             var matchedRows : Array<any> = [];
                             var insertRow : boolean = true;
                             var modArr : Array<any> = [];
                             if(sheetCPTIndex){//CPT Code
                               obj['procedure_code'] = sheetCPTIndex;
                             } 
                             if(sheet[row][1]){//Modifier 1
                               var mod = sheet[row][1].toString();
                               if(mod.length!=2){
                                 fileError = true;
                                 this.toasterService.info('Modifier Code is invalid.It must consist of 2 digits at Row '+(parseInt(row)+1));
                                 break;
                               }
                               obj['modifier1'] = sheet[row][1];
                               modArr.push(mod);
                             }
                             if(sheet[row][2]){//Modifier 2
                               var mod = sheet[row][2].toString();
                               if(mod.length!=2){
                                 fileError = true;
                                 this.toasterService.info('Modifier Code is invalid.It must consist of 2 digits at Row '+(parseInt(row)+1));
                                 break;
                               }
                               obj['modifier2'] = sheet[row][2];
                               modArr.push(mod);
                             }
                             if(sheet[row][3]){//Modifier 3
                               var mod = sheet[row][3].toString();
                               if(mod.length!=2){
                                 fileError = true;
                                 this.toasterService.info('Modifier Code is invalid.It must consist of 2 digits at Row '+(parseInt(row)+1));
                                 break;
                               }
                               obj['modifier3'] = sheet[row][3];
                               modArr.push(mod);
                             }
                             if(sheet[row][4]){//Modifier 4
                               var mod = sheet[row][4].toString();
                               if(mod.length!=2){
                                 fileError = true;
                                 this.toasterService.info('Modifier Code is invalid.It must consist of 2 digits at Row '+(parseInt(row)+1));
                                 break;
                               }
                               obj['modifier4'] = sheet[row][4];
                               modArr.push(mod);
                             }
                             if(sheet[row][5]){//Charge
                               obj['charge'] = sheet[row][5].toString();
                             }
                             obj['modifier'] = modArr;
                             if(sheet[row][5] < 0 || sheet[row][5] > 99999.99){
                               fileError = true;
                               this.toasterService.info('Procedure\'s Charge value is invalid, It must be greater than 0 and less than 99999.99 in Row# '+ (parseInt(row)+1));
                               break;
                             }else{
                               if(this.importCPTArr[sheetCPTIndex]){
                                 this.importCPTArr[sheetCPTIndex].forEach((item,index) => {
                                   matchedRows = [];
                                   if(item.modifier1){
                                     if(sheet[row][1]){
                                       if(item['modifier1']==sheet[row][1]){
                                         //Item Matched Override the charge
                                         matchedRows.push(true);
                                       }else{
                                         //Not Matched
                                         matchedRows.push(false);
                                       }
                                     }else{
                                       matchedRows.push(false);
                                       //Not Matched
                                     }
                                   }else{
                                     if(sheet[row][1]){
                                       //Not Matched
                                       matchedRows.push(false);
                                     }else{
                                       //Matched 
                                       matchedRows.push(true);
                                     }
                                   }
                                   if(item['modifier2']){
                                     if(sheet[row][2]){
                                       if(item['modifier2']==sheet[row][2]){
                                         //Item Matched Override the charge
                                         matchedRows.push(true);
                                       }else{
                                         //Not Matched
                                         matchedRows.push(false);
                                       }
                                     }else{
                                       matchedRows.push(false);
                                       //Not Matched
                                     }
                                   }else{
                                     if(sheet[row][2]){
                                       //Not Matched
                                       matchedRows.push(false);
                                     }else{
                                       //Matched 
                                       matchedRows.push(true);
                                     }
                                   }
                                   if(item['modifier3']){
                                     if(sheet[row][3]){
                                       if(item['modifier3']==sheet[row][3]){
                                         //Item Matched Override the charge
                                         matchedRows.push(true);
                                       }else{
                                         //Not Matched
                                         matchedRows.push(false);
                                       }
     
                                     }else{
                                       matchedRows.push(false);
                                       //Not Matched
                                     }
                                   }else{
                                     if(sheet[row][3]){
                                       //Not Matched
                                       matchedRows.push(false);
                                     }else{
                                       //Matched 
                                       matchedRows.push(true);
                                     }
                                   }
                                   if(item['modifier4']){
                                     if(sheet[row][4]){
                                       if(item['modifier4']==sheet[row][4]){
                                         //Item Matched Override the charge
                                         matchedRows.push(true);
                                       }else{
                                         //Not Matched
                                         matchedRows.push(false);
                                       }
     
                                     }else{
                                       matchedRows.push(false);
                                       //Not Matched
                                     }
                                   }else{
                                     if(sheet[row][4]){
                                       //Not Matched
                                       matchedRows.push(false);
                                     }else{
                                       //Matched 
                                       matchedRows.push(true);
                                     }
                                   }
                                   //If all TRUE the override the row
                                   //Otherwise allow the row to enter  
                                   let itemMatched : Boolean = true;
                                   for(let i = 0;i<matchedRows.length;i++){
                                     if(matchedRows[i]==false){
                                       itemMatched = false;
                                       break;
                                     }
                                   }
                                   if(itemMatched){
                                     this.importCPTArr[sheetCPTIndex][index] = obj;
                                     insertRow = false;
                                     return;
                                   }
                                 });
                                 if(insertRow){
                                   this.importCPTArr[sheetCPTIndex].push(obj);
                                 }
                               }else{
                                 var arr  :Array<any> = [];
                                 this.importCPTArr[sheetCPTIndex] = arr;
                                 this.importCPTArr[sheetCPTIndex].push(obj);
                               }
                             }
     
                       }
                       if(fileError==false){
                         console.log('Imported Arr:',this.importCPTArr);
                         var modifierKeyList : Array<any> = [];
                         var finalCPTArr : Array<any> = [];
                         for(let key in this.importCPTArr){

                           for(let i=0;i<this.importCPTArr[key].length;i++){
                             var item = this.importCPTArr[key];
                             if(item[i]['modifier1']){
                               if(modifierKeyList[item[i]['modifier1']]){
                               }else{
                                 modifierKeyList[item[i]['modifier1']] = item[i]['modifier1']
                               }

                             }
                             if(item[i]['modifier2']){
                               if(modifierKeyList[item[i]['modifier2']]){
                               }else{
                                 modifierKeyList[item[i]['modifier2']] = item[i]['modifier2']
                               }
                             }
                             if(item[i]['modifier3']){
                               if(modifierKeyList[item[i]['modifier3']]){
                               }else{
                                 modifierKeyList[item[i]['modifier3']] = item[i]['modifier3']
                               }
                             }
                             if(item[i]['modifier4']){
                               if(modifierKeyList[item[i]['modifier4']]){
                               }else{
                                 modifierKeyList[item[i]['modifier4']] = item[i]['modifier4']
                               }
                             }
                           }


                         }

                       /***************************************************
                           Business Rule 6: Procedures, modifier key if already 
                           available in the destination fee schedule; procedure 
                           fee will be updated with the imported procedure 
                           fee schedule amount.
                       **************************************************/
                         let oldCPTChargeArr : Array<any> = [];
                        //  for(let i=0;i<this.CPTControlsArr.value.length;i++){
                        //    if(oldCPTChargeArr[this.CPTControlsArr.value[i].procedure_code]){
                        //     oldCPTChargeArr[this.CPTControlsArr.value[i].procedure_code].push(this.CPTControlsArr.value[i]);
                        //    }else{
                        //      var arr : Array<any> = [];``
                        //    oldCPTChargeArr[this.CPTControlsArr.value[i].procedure_code] = arr;
                        //    oldCPTChargeArr[this.CPTControlsArr.value[i].procedure_code].push( this.CPTControlsArr.value[i]);
                          

                        //    }
                        //  }
                         var modifierExisted : boolean = false;
                         var cptMatched : Array<any> = [];

                         for(let key in oldCPTChargeArr){
                          
                          if(key!=""){
                            for(let index in oldCPTChargeArr[key]){
                              cptMatched = [];
                              modifierExisted = false;
                              if(this.importCPTArr[key]){
                                for(let cptKey in this.importCPTArr[key]){
                                  if(this.importCPTArr[key][cptKey]['modifier'].length==oldCPTChargeArr[key][index].modifier.length){
                                    let modifierMatched : boolean = true;
                                    for(let j=0;j<this.importCPTArr[key][cptKey]['modifier'].length;j++){
                                      if(this.importCPTArr[key][cptKey]['modifier'][j]!=oldCPTChargeArr[key][index].modifier[j]){
                                        modifierMatched = false;
                                      }
                                    }
                                    if(modifierMatched){
                                      this.importCPTArr[key][cptKey]['id'] = oldCPTChargeArr[key][index]['id'];
                                      this.importCPTArr[key][cptKey]['fee_schedule_id'] = oldCPTChargeArr[key][index]['fee_schedule_id'];
                                      this.importCPTArr[key][cptKey]['procedure_name'] = oldCPTChargeArr[key][index]['procedure_name'];
                                      cptMatched.push(true);
                                      break;
    
                                    }else{
                                      cptMatched.push(false);
                                    }
   
                                  }else{
                                    cptMatched.push(false);
                                  }                              
   
                                }
                                var cptMatchFlag = false;
                                for(let i=0;i<cptMatched.length;i++){
                                  if(cptMatched[i]==true){
                                    cptMatchFlag = true;
                                    break;
                                  }
   
                                }
                                if(cptMatchFlag==false){
                                  this.importCPTArr[key].push(oldCPTChargeArr[key][index]);
                                }
   
                              }else{
                                var arr : Array<any> = [];
                                this.importCPTArr[key] = arr;
                                this.importCPTArr[key].push(oldCPTChargeArr[key][index]);
                              }
                            }

                          
                          }

                         }
                       /**************End Rule6**************************/


                       /**************************************** 
                          Business Rule 1: The below loop will check if 
                         the imported modifier exist in system if not 
                         then save that modifier in the system.
                       /*****************************************/

                         let getModifierObsList : Array<any> = [];
                         let saveModifierObsList : Array<any> = [];
                         var modError : boolean = false;
                         for(let key in modifierKeyList){
                           var paramObj = {params : {
                             modifier_code : key,
                            is_dental: this.form.is_dental.value
                            }}
                           getModifierObsList.push(this.settingService.getModifiersListing(paramObj));

                         }
                         if(getModifierObsList.length>0){
                          forkJoin(getModifierObsList).subscribe(res=>{
                            var count = 0;
                            for(let key in modifierKeyList){
                              if(res[count]){
                                var response = res[count]['response'];
                                if(response.code==0){
                                  if(response.data.length==0){
                                    var paramObj = {
                                      modifier_code : key,
                                      description : key,
                                      is_active : 'true'
                                    }
                                    saveModifierObsList.push(this.settingService.saveModifiers(paramObj));
                                  }

                                }else if(response.code==1){
                                  this.toasterService.info(response.msg);
                                }else if(response.code==-1){
                                  modError = true;
                                  this.toasterService.error(response.msg);
                                  
                                }
                                count++;
                              }
                            }
                            if(saveModifierObsList.length!=0){
                              forkJoin(saveModifierObsList).subscribe(res=>{
                                if(res){
                                var count = 0;
                                for(let key in modifierKeyList){
                                  if(res[count]){
                                    var response = res[count]['response'];
                                    if(response.code==0){

                                    }else if(response.code==1){
                                      this.toasterService.info(response.msg);
                                    }else if(response.code==-1){
                                      modError = true;
                                      this.toasterService.error(response.msg);
                                    }
                                    count++;
                                  }
                                }
                                // this.populateFinalImportedCptList(cptDescriptionArr);
                              }
                              },err=>{
                                modError = true;
                              })
                            }else{
                              // this.populateFinalImportedCptList(cptDescriptionArr);
                            }
                          },err=>{
                            modError = true;
                            this.toasterService.error(err.message);
                          });
                        }else{
                          // this.populateFinalImportedCptList(cptDescriptionArr);
                        }
                       }else{
                         //this.activeModal.close('close');
                         this.shareData.showHideLoader('hide');
                       }
                     }
                   },err=>{
                     this.toasterService.error(err.message);
                   });
                 }else{
                   this.shareData.showHideLoader('hide');
                   var msg = 'Procedure Code is invalid at Row '+invalidCPTRow;
                   this.toasterService.info(msg);
                 }
               }else{
                 this.shareData.showHideLoader('hide');
                 if(invalidCPT){
                   var msg = 'Procedure Code is invalid at Row '+invalidCPTRow;
                   this.toasterService.info(msg);
                 }else{
                   this.toasterService.info('Data is required to import');
                 }
               }
                /*************************************************************/
             }
            };
          }else{
            console.log('Import Form:',this.importFeeScheduleForm.value);
            this.importFeeScheduleForm.get('cpt_charge_file').setValidators([Validators.required]);
            this.importFeeScheduleForm.get('cpt_charge_file').setErrors({required : true});
            this.importFeeScheduleForm.get('cpt_charge_file').updateValueAndValidity();
          }
        }
        /****************************************************************************************/


        /**************************************** COPY FEE SCHEDULE ************************************************/
        copyFeeScheduleForm = this.fb.group({
          fee_schedule_id : [this.feeScheduleID,[Validators.required]],
          fee_amount_title : ['',[Validators.required]],
          percentage : ['',[Validators.required , NoWhitespaceValidator()]],
          expected_fee_amount_title : ['',[]],
          expected_fee_percentage : ['',[NoWhitespaceValidator()]],
        });
        copyFeeScheduleFormSubmitted = false;
        copyFeeSchedule(){
          this.copyFeeScheduleFormSubmitted = true
          if(this.copyFeeScheduleForm.valid){

            this.shareData.showHideLoader('show');
            console.log('copyFeeSchedule:',this.copyFeeScheduleForm.value);
            var copyObj = this.copyFeeScheduleForm.value;
            this.settingService.getFeeScheduleListing({params : {id : copyObj.fee_schedule_id}}).subscribe(res=>{
              var response = res['response'];
              var data = [];
              if(response.code==0){
                if(response.data){
                  if(response.data['AdminFeeSchedule']){
                    var fsData = response.data['AdminFeeSchedule'];
                    if (!this.form.is_tier.value && (this.current_practice == '102' || this.current_practice == '111' || this.current_practice == '1237')) {
                        this.feeScheduleForm.get('md_expected_fee_percentage').setValue(fsData.md_expected_fee_percentage);
                        this.feeScheduleForm.get('np_expected_fee_percentage').setValue(fsData.np_expected_fee_percentage);
                        this.feeScheduleForm.get('lcsw_expected_fee_percentage').setValue(fsData.lcsw_expected_fee_percentage);
                  }
                }
                  if(response.data['AdminFeeScheduleCptCode']){
                    var cptData = response.data['AdminFeeScheduleCptCode'];
                    if(cptData){
                      if(copyObj.fee_amount_title=="increase"){
                        for(let i=0; i<cptData.length;i++){
                          cptData[i]['fee_schedule_id'] = this.feeScheduleID;
                          cptData[i]['id'] = '';
                          var amount = (cptData[i].charge)*(copyObj.percentage/100);
                          var original  = parseFloat(cptData[i].charge);
                          amount = (original) + (amount);
                          cptData[i].charge = amount;
                        }
                      }else if(copyObj.fee_amount_title=="decrease"){
                        for(let i=0; i<cptData.length;i++){
                          cptData[i]['fee_schedule_id'] = this.feeScheduleID;
                          cptData[i]['id'] = '';
                          var amount = (cptData[i].charge)*(copyObj.percentage/100);
                          var original : number = cptData[i].charge;
                          amount = original - amount;
                          cptData[i].charge = amount;
                        }
                      }
                      if(copyObj.expected_fee_amount_title=="increase"){
                        for(let i=0; i<cptData.length;i++){
                          cptData[i]['fee_schedule_id'] = this.feeScheduleID;
                          cptData[i]['id'] = '';
                          var amount = (cptData[i].expected_fee)*(copyObj.expected_fee_percentage/100);
                          var original  = parseFloat(cptData[i].expected_fee);
                          amount = (original) + (amount);
                          cptData[i].expected_fee = amount;
                        }
                      }else if(copyObj.expected_fee_amount_title=="decrease"){
                        for(let i=0; i<cptData.length;i++){
                          cptData[i]['fee_schedule_id'] = this.feeScheduleID;
                          cptData[i]['id'] = '';
                          var amount = (cptData[i].expected_fee)*(copyObj.expected_fee_percentage/100);
                          var original : number = cptData[i].expected_fee;
                          amount = original - amount;
                          cptData[i].expected_fee = amount;
                        }
                      }
                      
                      if(!this.form.is_tier.value){
                        for(let i=0;i<cptData.length;i++){
                          cptData[i].effective_start_date = this.form.effective_start_date.value;
                          cptData[i].effective_end_date = this.form.effective_end_date.value;
                          if (cptData[i].expected_fee && (this.current_practice == '102' || this.current_practice == '111' || this.current_practice == '1237')) {
                              // Calculate provider-specific expected fees
                              const md_percentage = this.feeScheduleForm.get('md_expected_fee_percentage').value || 0;
                              const np_percentage = this.feeScheduleForm.get('np_expected_fee_percentage').value || 0;
                              const lcsw_percentage = this.feeScheduleForm.get('lcsw_expected_fee_percentage').value || 0;
                            
                              cptData[i].md_expected_fee = +(cptData[i].expected_fee * md_percentage / 100).toFixed(2);
                              cptData[i].np_expected_fee = +(cptData[i].expected_fee * np_percentage / 100).toFixed(2);
                              cptData[i].lcsw_expected_fee = +(cptData[i].expected_fee * lcsw_percentage / 100).toFixed(2);
                          }
                         }
                      }
                      this.saveFeeScheduleEvt({ module:'copy' , feeScheduleCPTData:cptData});
                      // console.log('Updated:',cptData);                      
                      // if(this.feeScheduleForm.value){
                      //   var cpts = this.feeScheduleForm.value['CptsInfo'];
                      //   var oldCptArr : Array<any> = [];
                      //   for(let i = 0;i<cpts.length;i++){
                      //     if(oldCptArr[cpts[i].procedure_code]){
                      //       oldCptArr[cpts[i].procedure_code].push(cpts[i]);
          
                      //     }else{
                      //       var arr  :Array<any> = [];
                      //       oldCptArr[cpts[i].procedure_code] = arr;
                      //       oldCptArr[cpts[i].procedure_code].push(cpts[i]);
          
                      //     }
                      //   }
                        
                        
                      //   cptData.forEach(item => {

                      //     if(oldCptArr[item.procedure_code]){
                      //     var modifierArr = item.modifier.split(',');
                      //     var cptMatched : Array<any> = [];
                      //       for(let i = 0;i<oldCptArr[item.procedure_code].length;i++){
                              
                      //         if(modifierArr.length==oldCptArr[item.procedure_code][i]['modifier'].length){
                      //           let modifierMatched : boolean = true;
                      //           for(let j=0;j<modifierArr.length;j++){
                      //         // console.log('Available:',oldCptArr[item.procedure_code][i].modifier[j]);
                                  
                      //             if(modifierArr[j]!=oldCptArr[item.procedure_code][i].modifier[j]){
                                    
                      //               modifierMatched = false;

                      //             }
                                  
                      //           }
                      //           if(modifierMatched){
                      //             oldCptArr[item.procedure_code][i].charge = item.charge;
                      //             cptMatched.push(true);

                      //           }else{
                      //             cptMatched.push(false);
                      //           }

                      //         }else{
                      //           //Not Matched - Push
                      //           cptMatched.push(false);

                      //         }
                      //       }
                      //       var cptMatchFlag = false;
                      //       for(let i=0;i<cptMatched.length;i++){
                      //         if(cptMatched[i]==true){
                      //           cptMatchFlag = true;
                      //           break;
                      //         }

                      //       }
                      //       if(cptMatchFlag==false){
                      //       oldCptArr[item.procedure_code].push(item);
                      //       }
                      //     }else{
                      //       //Create Entry
                      //       var arr  :Array<any> = [];
                      //       oldCptArr[item.procedure_code] = arr;
                      //       oldCptArr[item.procedure_code].push(item);
                      //     }
                          
                      //   });
                      //   var finalCPTArr : Array<any> = [];
                      //   for(let item in oldCptArr){
                      //     if(item!=""){
                      //       for(let i=0;i<oldCptArr[item].length;i++){
                      //         let data = oldCptArr[item][i];
                      //         if(data.modifier){
                      //           if(typeof data.modifier == "string"){
                      //             data.modifier = data.modifier.split(',');
                      //           }
                      //           if(data.modifier.modifier==""){
                      //             data.modifier.modifier = [];
                      //           }
                      //         }
                      //         finalCPTArr.push(data);
                      //       }
                      //   }

                      //   }
                      //   // this.clearCPTFields();
                      //   // this.createCPTFields(finalCPTArr.length);
                      //   // this.CPTControlsArr.patchValue(finalCPTArr);
                      //   this.shareData.showHideLoader('hide');
                      //   this.activeModal.close();
                      // }
                      
                    
                    }
                  
                  }
              }
              }else if(response.code==1){
                this.toasterService.info(response.msg);
  
              }else if(response.code==-1){
                this.toasterService.error(response.msg);
  
  
              }
            },err=>{
              this.toasterService.error(err.message);
            this.shareData.showHideLoader('hide');
              
            });

          }else{
            console.log('Invalid Fee Schedule:',this.feeScheduleForm.value);
          }
            
        }
        getCPTChargeList(feeScheduleID){
          var paramObj = {
            params : {
              id : feeScheduleID,
            }
          }
          
          


        }
        openCopyFeeSchedulePopup(popupRef){
          let nameStatus = this.feeScheduleForm.get('name').status;
          let effectiveStartDateStatus = this.feeScheduleForm.get('effective_start_date').status;
          if(nameStatus == 'VALID' && effectiveStartDateStatus=='VALID'){
            this.copyFeeScheduleFormSubmitted = false;
            this.copyFeeScheduleForm.reset();
            this.copyFeeScheduleForm.get('fee_schedule_id').setValue('');
            this.copyFeeScheduleForm.get('fee_amount_title').setValue('');
            this.copyFeeScheduleForm.get('expected_fee_amount_title').setValue('');
            this.activeModal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
            this.getFeeScheduleLookupList();
          }else{
            this.toasterService.error('Please enter Fee Schedule name & Effective dates first to continue.');
          }
        }
        getFeeScheduleLookupList(){
          let paramObj = {params : {}};
          if(this.isDentalEnabled){
            if(this.form.is_dental.value){
              paramObj.params = {is_dental : 1};
            }else{
              paramObj.params = {is_dental : 0};
            }
          }else{
            paramObj.params = {is_dental : 0};
          }
          this.settingService.getFeeScheduleLookup(paramObj).subscribe(res=>{
            var response = res['response'];
            if(response.code==0){
              this.feeScheduleList = response.data;

            }else if(response.code==1){
              this.toasterService.info(response.msg);

            }else if(response.code==-1){
              this.toasterService.error(response.msg);
              
            }

          },err=>{
            this.toasterService.error(err.message);

          });

        }

    /****************************************************************************************/
    /**************************************************
            DENTAL MODULDE STATUS SUBSCRIPTION
     **************************************************/
    isdentalEnableSubscription:Subscription = null;
    isDentalEnabled : boolean = false;
    subscribeDentalPracticeStatus(){
      this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
        this.isDentalEnabled = dentalStatus;
      });
    }
    /******************************************************/
  uploadNewExcelFile(){
    this.importedFeeScheduleList = [];
    var file = this.importFeeScheduleForm.get('cpt_charge_file').value;
    if(file){
      this.importFeeScheduleForm.get('cpt_charge_file').clearValidators();
      this.importFeeScheduleForm.get('cpt_charge_file').updateValueAndValidity();
      const reader: FileReader = new FileReader();
      reader.readAsBinaryString(file);
      reader.onload = (e: any) => {
        /* read workbook */
        const bstr: string = e.target.result;
        const wb: XLSX.WorkBook = XLSX.read(bstr, {type: 'binary'});
       
        /* grab first sheet */
        const wsname: string = wb.SheetNames[0];
        const ws: XLSX.WorkSheet = wb.Sheets[wsname];
        var sheet = <XLSX.AOA2SheetOpts>(XLSX.utils.sheet_to_json(ws, {header: 1}));
        if(sheet){
          
          let headColumn = this.importFeeScheduleForm.get('column_head').value;

          headColumn = (headColumn=="true"||headColumn==true)
          let skipHeadRow : boolean = false;

          if(headColumn==true){
            skipHeadRow= true;
          }
         /************************************************************
           CPT Indexed array is use to check if cpt not exist in system
           then skip that cpt during import.
         /*************************************************************/
          this.shareData.showHideLoader('show');
          for(let row in sheet){
            if(skipHeadRow){
              skipHeadRow = false;
              continue;
            }
            //Empty Rows in excel file should not be checked
            if(sheet[row] && sheet[row].length<=0){
              continue;
            }
            let obj = {};
            let modArr : Array<any> = [];
            if(sheet[row][0]){
              obj['procedure_name'] = sheet[row][0].toString();
              obj['procedure_code'] = sheet[row][0].toString();
              if(sheet[row][1]){
                modArr.push(sheet[row][1]);
              }
              if(sheet[row][2]){
                modArr.push(sheet[row][2]);
              }
              if(sheet[row][3]){
                modArr.push(sheet[row][3]);
              }
              if(sheet[row][4]){
                modArr.push(sheet[row][4]);
              }
              obj['modifier'] = modArr.join(',');
              obj['modifier'] = obj['modifier'].trim();
              obj['expected_fee'] = sheet[row][5];
              obj['charge'] = sheet[row][6];
              if (!this.form.is_tier.value && obj['expected_fee'] && (this.current_practice == '102' || this.current_practice == '111' || this.current_practice == '1237')) {
                // Calculate provider-specific expected fees
                const md_percentage = this.feeScheduleForm.get('md_expected_fee_percentage').value || 0;
                const np_percentage = this.feeScheduleForm.get('np_expected_fee_percentage').value || 0;
                const lcsw_percentage = this.feeScheduleForm.get('lcsw_expected_fee_percentage').value || 0;
              
                obj['md_expected_fee'] = +(obj['expected_fee'] * md_percentage / 100).toFixed(2);
                obj['np_expected_fee'] = +(obj['expected_fee'] * np_percentage / 100).toFixed(2);
                obj['lcsw_expected_fee'] = +(obj['expected_fee'] * lcsw_percentage / 100).toFixed(2);
              }
              if(sheet[row][7]){
                obj['effective_start_date'] = this.getNgbDateFromExcel(sheet[row][7]);
              }else{
                obj['effective_start_date'] = this.feeScheduleForm.get('effective_start_date').value;
              }
              if(sheet[row][8]){
                obj['effective_end_date'] = this.getNgbDateFromExcel(sheet[row][8]);
              }else{
                obj['effective_end_date'] = this.feeScheduleForm.get('effective_end_date').value;
              }
              this.importedFeeScheduleList.push(obj);
            }else{
              continue;
            }
            // this.clearCPTFields();
            // this.createCPTFields(finalCPTArr.length);
  
            // this.CPTControlsArr.patchValue(finalCPTArr);
            
         }
         console.log('Import Fee Schedule List:',this.importedFeeScheduleList);
         this.shareData.showHideLoader('hide');
         this.activeModal.close('close');
         this.activeModal = this.modalService.open(this.importedFeeScheduleListPopup,{size:'lg',keyboard:false,backdrop : 'static'}); 
          /*************************************************************/
       }
      };
    }else{
      console.log('Import Form:',this.importFeeScheduleForm.value);
      this.importFeeScheduleForm.get('cpt_charge_file').setValidators([Validators.required]);
      this.importFeeScheduleForm.get('cpt_charge_file').setErrors({required : true});
      this.importFeeScheduleForm.get('cpt_charge_file').updateValueAndValidity();
    }
  }
  saveFeeScheduleEvt(evt){
    this.formSubmitted = true;
      console.log('Event:',evt);
      var feeScheduleObj = Object.assign({},this.feeScheduleForm.getRawValue());
      if(evt && (evt.module == 'import'||evt.module == 'copy')){
        for(let i=0;i<feeScheduleObj['CptsInfo'].length;i++){
          if(!feeScheduleObj['CptsInfo'][i]['charge'] || !feeScheduleObj['CptsInfo'][i]['procedure_code'] || !feeScheduleObj['CptsInfo'][i]['procedure_name']){
            feeScheduleObj['CptsInfo'].splice(i,1);
          }
        }
        // this.checkForUniqueCptRows(evt['feeScheduleCPTData'],feeScheduleObj['CptsInfo']);
        // feeScheduleObj['CptsInfo'] = [...feeScheduleObj['CptsInfo'],...evt['feeScheduleCPTData']];
        feeScheduleObj['CptsInfo'] = evt['feeScheduleCPTData'];
        if(this.activeModal){
          this.activeModal.close();
        }
      }else if(evt && (evt.module == 'resolveError')){
        for(let i=0;i<feeScheduleObj['CptsInfo'].length;i++){
          if(!feeScheduleObj['CptsInfo'][i]['charge'] || !feeScheduleObj['CptsInfo'][i]['procedure_code'] || !feeScheduleObj['CptsInfo'][i]['procedure_name']){
            feeScheduleObj['CptsInfo'].splice(i,1);
          }
        }
        //this.checkForUniqueCptRows(evt['feeScheduleCPTData'],feeScheduleObj['CptsInfo']);
        //feeScheduleObj['CptsInfo'] = [...feeScheduleObj['CptsInfo'],...evt['feeScheduleCPTData']];
        feeScheduleObj['CptsInfo'] = evt['feeScheduleCPTData'];
      }else if(evt && (evt.module == 'editForm')){
        let nameStatus = this.feeScheduleForm.get('name').status;
        let effectiveStartDateStatus = this.feeScheduleForm.get('effective_start_date').status;
        let effectiveEndDateStatus = this.feeScheduleForm.get('effective_end_date').status;
        if(nameStatus != 'VALID' || effectiveStartDateStatus !='VALID' || effectiveEndDateStatus !='VALID'){
          return;
        }
        feeScheduleObj['CptsInfo'] = [];
      }else{
        if(this.feeScheduleForm.valid){
          //feeScheduleObj['CptsInfo'] = [...feeScheduleObj['CptsInfo'],...feeScheduleObj['newCptsInfo']];
          feeScheduleObj['CptsInfo'] = feeScheduleObj['newCptsInfo'];
        }else{
          return;
        }
      }
      this.saveFeeSchedule(feeScheduleObj);
  }
  checkForUniqueCptRows(updatedList=[],oldList=[]){
    for(let i=0;i<updatedList.length;i++){
      for(let j=0;j<oldList.length;j++){
        if(updatedList[i]['id'] == oldList[j]['id']){
          oldList.splice(j,1);
        }
      }
    }

  }
  exportFeeScheduleAsCSV(){
    if(this.feeScheduleID){
      let paramObj = {
        params : {
          id : this.feeScheduleID,
          isformatedResponse : true
        },
        responseType:'blob',
      }
      this.shareData.showHideLoader('show');
      this.settingService.exportFeeSchedule(paramObj).subscribe((res:any)=>{
        this.shareData.showHideLoader('hide');
        let date = new Date();
        let url = window.URL.createObjectURL(res);
        let a = document.createElement('a');
        document.body.appendChild(a);
        a.setAttribute('style', 'display: none');
        a.href = url;
        a.download = 'Fee Schedule - ' + date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() ;
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }else{
      this.toasterService.error('Fee schedule ID is required.');
    }

  }
  onChangeSelfPay(){
    console.log(this.isSelfPay);
    if(this.isSelfPay){
      this.form.plan_id.disable();
      this.form.plan_id.setValue([]);
    }else{
      this.form.plan_id.enable();
    }
  }
  ngAfterViewInit()
  {
    this.urlSubscription = this.route.data.pipe(delay(100)).subscribe(p=>{ 
      if(p['action'] == "View")
      {
        this.IsViewOnly=true;
        this.feeScheduleForm.disable();
      }
    });
  }
  tierFeeScheduleFormValidation(isTier) {

    (<FormGroup>this.form.CptsInfo['controls'][0]).addControl('description',new FormControl('',[]));
    if(this.form.newCptsInfo['controls'].length==1){
      (<FormGroup>this.form.newCptsInfo['controls'][0]).addControl('description',new FormControl('',[]));
    }
    if(isTier) {
      this.form.tier_charge1.setValidators([Validators.required]);
      this.form.tier_charge1.setErrors({required : true});
      this.form.tier_charge2.setValidators([Validators.required]);
      this.form.tier_charge2.setErrors({required : true});
      this.form.tier_charge3.setValidators([Validators.required]);
      this.form.tier_charge3.setErrors({required : true});
    }else {
      (<FormGroup>this.form.CptsInfo['controls'][0]).addControl('charge',new FormControl('',[Validators.required]));
      (<FormGroup>this.form.CptsInfo['controls'][0]).addControl('modifier',new FormControl('',[]));
      (<FormGroup>this.form.CptsInfo['controls'][0]).addControl('expected_fee',new FormControl('',[]));
      (<FormGroup>this.form.CptsInfo['controls'][0]).addControl('effective_start_date',new FormControl(null,[]));
      (<FormGroup>this.form.CptsInfo['controls'][0]).addControl('effective_end_date',new FormControl(null,[]));
      if(this.form.newCptsInfo['controls'].length==1){
        (<FormGroup>this.form.newCptsInfo['controls'][0]).addControl('charge',new FormControl('',[Validators.required]));
        (<FormGroup>this.form.newCptsInfo['controls'][0]).addControl('modifier',new FormControl('',[]));
        (<FormGroup>this.form.newCptsInfo['controls'][0]).addControl('expected_fee',new FormControl('',[]));
        (<FormGroup>this.form.newCptsInfo['controls'][0]).addControl('effective_start_date',new FormControl(null,[]));
        (<FormGroup>this.form.newCptsInfo['controls'][0]).addControl('effective_end_date',new FormControl(null,[]));
       
      }
      this.form.tier_charge1.clearValidators();
      this.form.tier_charge2.clearValidators();
      this.form.tier_charge3.clearValidators();
    }
    this.form.tier_charge1.updateValueAndValidity();
    this.form.tier_charge2.updateValueAndValidity();
    this.form.tier_charge3.updateValueAndValidity();
  }
  setEffectiveDatesLimit(effectiveDate) {
    if(this.form.is_tier.value){
      return;
    }
    if (effectiveDate == 'effective_start_date') {

      if (this.form.effective_start_date.hasError('ngbDate')) {
        this.setEffectiveDatesLimitWrapper(false);
      } else {
        this.setEffectiveDatesLimitWrapper();
      }

    }

    if (effectiveDate == 'effective_end_date') {

      if (this.form.effective_end_date.hasError('ngbDate')) {
        this.setEffectiveDatesLimitWrapper(false);
      } else {
        this.setEffectiveDatesLimitWrapper();
      }
    }
  }
  setEffectiveDatesLimitWrapper(setValidation: boolean = true) {
      this.fee_schedule_charge_procedure.setCPTEffectiveDateLimit(setValidation);
  }
  // onDentalPlanCheckboxChange(isDental){
  //   this.form.plan_name.setValue('');
  //   this.form.plan_id.setValue('');
  // }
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
  getAllProviders(){
    let queryParams:any = {
          params:{
            provider_type : 'rendering',
            role: 1,
            all: true,
            ipms: true,
            keyword_search: 1
          }
      }
      this.settingService.getAllProviders('rendering',queryParams).subscribe(res=>{
      if(res['response']['code']==0){
        this.providersList = res['response']['data'];
      }
      },err=>{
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
  onChangeLocation(selectedItems){
    console.log(selectedItems);
    let existingLocationIds = new Set(this.selectedLocations.map(item => item.location_id));

      selectedItems.forEach(newItem => {
          if (!existingLocationIds.has(newItem.id)) {
            this.selectedLocations.push({
                  id: '',
                  location_id: newItem.id
              });
              existingLocationIds.add(newItem.id); // Update the set with the new location_id
          }
      });
  }
  onChangeProvider(selectedItems){
    console.log(selectedItems);
    let existingProviderIds = new Set(this.selectedProviders.map(item => item.rendering_provider_id));

      selectedItems.forEach(newItem => {
          if (!existingProviderIds.has(newItem.User.id)) {
            this.selectedProviders.push({
                  id: '',
                  rendering_provider_id: newItem.User.id
              });
              existingProviderIds.add(newItem.User.id); // Update the set with the new provider_id
          }
      });
  }
  onChangePlan(selectedItems){
    console.log(selectedItems);
    this.planErrorMessage = false;
    let existingPlanIds = new Set(this.selectedPlans.map(item => item.plan_id));

      selectedItems.forEach(newItem => {
          if (!existingPlanIds.has(newItem.id)) {
            this.selectedPlans.push({
                  id: '',
                  plan_id: newItem.id
              });
              existingPlanIds.add(newItem.id); // Update the set with the new plan_id
          }
      });
  }
  lookupTagsTooltip(items){
    return items.slice(1).map(item => item.name).join(', ');
  }
  providerLookupTagsTooltip(items){
    return items.slice(1).map(item => item.User.name).join(', ');
  }
  
  get cptRows(): FormArray {
    return this.feeScheduleForm.get('newCptsInfo') as FormArray;
  }

  selectLocationFromList(selectedLocationIds) {
    if(selectedLocationIds[0].toLowerCase() == 'all'){
      this.form.location_id.setValue([]);
    }else{
      // Create a set of existing location IDs for quick lookup
      let existingLocationIds = new Set(this.selectedLocations.map(item => item.location_id));

      // Add new locations to the selectedLocations array if they are not already present
      selectedLocationIds.forEach(locationId => {
        if (!existingLocationIds.has(locationId)) {
          this.selectedLocations.push({
            id: '',
            location_id: locationId
          });
          existingLocationIds.add(locationId); // Update the set with the new location_id
        }
      });

      // Merge manually selected locations with the selectedLocations array
      const currentLocations = this.feeScheduleForm.get('location_id').value || [];
      const mergedLocations = [...currentLocations, ...selectedLocationIds];

      // Bind the merged locations array to the location_id form control
      this.feeScheduleForm.get('location_id').setValue(mergedLocations);
    }
    
    // Close the location modal if it is open
    if (this.locationModalRef) {
      this.locationModalRef.close();
    }
  }
  openLocationSearchPopup(popupRef){
      this.locationModalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.locationModalRef.result.then(resultRes=>{
      });
  }
  openProviderSearchPopup(popupRef){
      this.providerModalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.providerModalRef.result.then(resultRes=>{
      });
  }
  selectProviderFromList(selectedProviderIds) {
    if(selectedProviderIds[0].toLowerCase() == 'all'){
      this.form.provider_id.setValue([]);
    }else{
      // Create a set of existing provider IDs for quick lookup
      let existingProviderIds = new Set(this.selectedProviders.map(item => item.rendering_provider_id));

      // Add new providers to the selectedProviders array if they are not already present
      selectedProviderIds.forEach(providerId => {
        if (!existingProviderIds.has(providerId)) {
          this.selectedProviders.push({
            id: '',
            rendering_provider_id: providerId
          });
          existingProviderIds.add(providerId); // Update the set with the new provider_id
        }
      });

      // Merge manually selected providers with the selectedProviders array
      const currentProviders = this.feeScheduleForm.get('provider_id').value || [];
      const mergedProviders = [...currentProviders, ...selectedProviderIds];
      
      // Bind the merged providers array to the provider_id form control
      this.feeScheduleForm.get('provider_id').setValue(mergedProviders);
    }

    // Close the provider modal if it is open
    if (this.providerModalRef) {
      this.providerModalRef.close();
    }
  }

  // Function to recalculate expected fees for a specific provider type
  recalculateProviderExpectedFees(providerFeeField: string, percentage: number) {
    this.cptRows.controls.forEach((row) => {
      const expectedFee = row.get('expected_fee').value || 0;
      const calculated = +(expectedFee * percentage / 100).toFixed(2);
      row.get(providerFeeField).setValue(calculated, { emitEvent: false });
    });
  }
  openPlanSearchPopup(popupRef){
    if(!this.isSelfPay){
      this.planModalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.planModalRef.result.then(resultRes=>{
      });
    }
  }
  selectPlanFromList(selectedPlanIds){
    this.planErrorMessage = false;
    if(selectedPlanIds[0].toLowerCase() == 'all'){
      this.form.plan_id.setValue([]);
    }else{
      // Create a set of existing plan IDs for quick lookup
      let existingPlanIds = new Set(this.selectedPlans.map(item => item.plan_id));

      // Add new plans to the selectedPlans array if they are not already present
      selectedPlanIds.forEach(planId => {
        if (!existingPlanIds.has(planId)) {
          this.selectedPlans.push({
            id: '',
            plan_id: planId
          });
          existingPlanIds.add(planId); // Update the set with the new plan_id
        }
      });

      // Merge manually selected plans with the selectedPlans array
      const currentPlans = this.feeScheduleForm.get('plan_id').value || [];
      const mergedPlans = [...currentPlans, ...selectedPlanIds];

      // Bind the merged plans array to the plan_id form control
      this.feeScheduleForm.get('plan_id').setValue(mergedPlans);
    }

    // Close the plan modal if it is open
    if (this.planModalRef) {
      this.planModalRef.close();
    }
  }
  getNgbDateFromExcel(cellValue) {
    const excelDate = +cellValue;// Ensure it's a number
    const jsDate = this.excelDateToJSDate(excelDate);
    return {
      year: jsDate.getFullYear(),
      month: jsDate.getMonth() + 1,
      day: jsDate.getDate()
    };
 }
 excelDateToJSDate(serial: number): Date {
  const utc_days = Math.floor(serial - 25569);
  const utc_value = utc_days * 86400; // seconds
  return new Date(utc_value * 1000);
}
}
