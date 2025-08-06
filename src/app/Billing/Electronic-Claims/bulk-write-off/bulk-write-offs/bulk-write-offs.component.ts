
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbDateParserFormatter, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, of } from 'rxjs';
import { BillingService } from 'src/app/Billing/billing.service';
import { CommonService, SettingService, ShareDataService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
import { catchError, debounceTime, distinctUntilChanged, tap, switchMap,  } from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';
import { isArray } from 'util';


@Component({
  selector: 'app-bulk-write-offs',
  templateUrl: './bulk-write-offs.component.html',
  styleUrls: ['./bulk-write-offs.component.css']
})
export class BulkWriteOffsComponent implements OnInit {

  @Input('view') view = 'template';
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Output('writeOffCompleted') writeOffCompleted = new EventEmitter<any>();
  formSubmitted = false;
  patientValueChanges : boolean = false;
  updatedPatient = null;
  renderingProviderID : any = '';
  locationList = [];
  modalRef: NgbModalRef;
  renderingProviderSubscription;
  WriteOffReasonCodes = ["1", "2", "3"];
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  isSelectAll : boolean = false;
  isAnyItemToSelect: boolean = true;
  
  CPTs$: Observable<any[]>;
  cptLookup$ = new Subject<string>();
  cptLookupLoader = false;
  cptLookupSearchFailed = false;
  isFromIMO = true;

  encounters$: Observable<any[]>;
  encounterIDLookup$ = new Subject<string>();
  encounterIDLookupLoader = false;
  encounterIDLookupSearchFailed = false;
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private dateParser : NgbDateParserFormatter,
    private modalService : NgbModal,
    private settingService : SettingService,
    private commonService : CommonService,
    private billingService : BillingService,
    private shareDataService : ShareDataService
  ) { }

  bulkWriteOffForm = this.fb.group({
    patient_name : [null,[]],
    pid : ['',[]],
    rendering_provider_id : ['' , []],
    rendering_provider_name : ['' , []],
    responsible_plan_id : [null],
    responsible_party : [''],
    referring_provider_name : ['',[]],
    referring_provider_id: ['',[]],
    location_id : [null,[]],
    dos_from : [null,[]],
    dos_to : [null,[]],
    min_plan_balance : ['',[Validators.required,Validators.min(0.01)]],
    max_plan_balance : ['',[Validators.required,Validators.min(0.01)]],
    min_patient_balance : ['',[Validators.required,Validators.min(0.01)]],
    max_patient_balance : ['',[Validators.required,Validators.min(0.01)]],
    // created_by : ['',[]],
    appointment_type_id : ['',[]],
    encounter_visit_type : [null,[]],
    encounter_type : ['',[]],
    group_code : [null,[]],
    reason_code : [null,[]],
    payment_type : ['',[]],
    billing_claim_status : [null,[]],
    cpt_codes : [null,[]],
    encounter_ids : [null,[]]
  });

  
  get form(){
    return this.bulkWriteOffForm.controls;
  }
  ngOnInit() {
   
    this.getInsuranceTypeUtilities();
    this.getPlanLookupUtility();
    this.getOthAdjustmentReasonCodes();
    this.getReasonCodesUtilities();
    this.getGroupCodesUtilities();
    this.getVisitTypeUtility();
    this.detectProviderChanges();
    this.getLocationUtility();
    this.getBillingClaimStatuses();
    this.loadCPTLookupSearch();
    this.loadEncounterIDSearch();
    // this.bulkWriteOffForm.get('dos_from').setValue(this.getToday());
    // this.bulkWriteOffForm.get('dos_to').setValue(this.getToday());
  }

  selectedPatient(obj){
    var patient  =  {pid : '',name : ''};
    if(obj && obj.length==1){
      obj = obj[0];
      patient.pid = obj.pid;
      patient.name = obj.name;
      if(obj.provider_id)
      {
        if(!this.bulkWriteOffForm.controls['rendering_provider_id'].value){
          this.bulkWriteOffForm.controls['rendering_provider_id'].setValue(obj.provider_id);
          this.bulkWriteOffForm.controls['rendering_provider_name'].setValue(obj.provider_name);
          this.renderingProviderID = obj.provider_id;
        }
      }
      if(obj.referring_id)
      {
        this.bulkWriteOffForm.controls['referring_provider_id'].setValue(obj.referring_id);
        this.bulkWriteOffForm.controls['referring_provider_name'].setValue(obj.referring_name);
      }

      var location_id = obj.default_location ? obj.default_location :(obj.patient_location_id?obj.patient_location_id : obj.location_id) ; 
      var location_name = obj.location_name?obj.location_name : (obj.patient_location?obj.patient_location : ''); 
      var locObj = {id : location_id, name : location_name};
      if(locObj && locObj.id && !this.bulkWriteOffForm.controls['location_id'].value){
        this.bulkWriteOffForm.controls['location_id'].setValue(locObj);
      }
    }else{
      //this.bulkWriteOffForm.controls['location_id'].setValue(null);
      this.form.responsible_party.setValue('');
    }
  }
  getReferringProviderResult(refProviderObj){
    console.log('Ref Provider Search:',refProviderObj);
  }

  getLocationUtility(){
    var paramObj = {params : {
      response: 'list',
    }}
    this.commonService.getLocationListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.locationList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  detectProviderChanges(){
    this.renderingProviderSubscription = this.bulkWriteOffForm.get('rendering_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'rendering_provider_id');
    });
    this.renderingProviderSubscription = this.bulkWriteOffForm.get('referring_provider_name').valueChanges.subscribe(change=>{
      this.checkProviderModel(change,'referring_provider_id');
    });
  }

  checkProviderModel(change,type){
    if(!change || change == ''){
      if(this.bulkWriteOffForm.controls[type].value)
         this.bulkWriteOffForm.controls[type].reset('');
      if(type=='rendering_provider_id'){
        this.renderingProviderID = '';
      }
    }else {
      let id,name;
      if(change.id){
        id = change.id;
      }else if(change.User){
        
        id = change.User.id;
      }
      if(id){
        this.bulkWriteOffForm.controls[type].setValue(id);
        if(type=='rendering_provider_id'){
          this.renderingProviderID = id;
        }
      }
    }
  }
  openEditProvider(content,ctrlID,name,type,formGroup=''){
    let id = formGroup['controls'][ctrlID].value;
    this.popupSettings['type'] = type; 
    this.popupSettings.user = id; 
    this.popupSettings.input = ctrlID;
    this.popupSettings.name = name;
    this.popupSettings.form = formGroup;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }
  openEditRefProvider(content,name){
    let id = this.bulkWriteOffForm.controls[name].value;
    this.popupSettings.user = id; 
    this.popupSettings.input = name;
    this.popupSettings.modalAdd = this.modalService.open(content, { size: 'lg' });
  }  
  updateSpecialtyList(evt){
    if(evt && evt.type=='rendering'){
      this.renderingProviderID = Object.assign({}, {id : evt.provider_id});
    }
  }
  patientAdded(event){
    console.log('Patient Added:;:',event);
    this.popupSettings.modal.close('patient_added');
    if(event){
      this.updatedPatient = {id :event.pid , name :event.full_name?event.full_name: event.fname +" "+event.lname};
    }
  }
  popupUserAdded(event){
    if(event.data.input){
      let input = event.data.input;
      // var ctrlName = event.data.type + '_provider_name' //Either Blling or Rendering
      var ctrlName =  event.data.name //Either Blling or Rendering
      event.data.form.controls[input].setValue(event.data.userObj.id);
      event.data.form.controls[ctrlName].setValue(event.data.userObj.name);
    }
  }
  popupReferringAdded(evt){
    // console.log('event:',evt);
    if(evt.data.userObj){
      if(evt.data.userObj.ExternalProvider){
        var obj = evt.data.userObj.ExternalProvider;

      }else{
        var obj = evt.data.userObj;
      }
      this.form.referring_provider_id.setValue(obj.id);          
      this.form.referring_provider_name.setValue(obj.name);          
    }
  }
  writeOffEntries = [];
  saveOtherWOInBulk(isPreview,popupRef){
    this.formSubmitted = true;
    console.log(this.bulkWriteOffForm.value);
    if(isPreview){
      this.form.group_code.clearValidators();
      this.form.reason_code.clearValidators();
    }else{
      this.form.group_code.setValidators([Validators.required]);
      this.form.reason_code.setValidators([Validators.required]);
    }
    this.form.group_code.updateValueAndValidity();
    this.form.reason_code.updateValueAndValidity();
    if(this.bulkWriteOffForm.valid){
      if(isPreview){
        this.isSelectAll = false;
        this.saveAPICall(isPreview);
      }else{
        if(this.writeOffEntries.filter(x=> x.selected).length<=0){
          this.toasterService.error("Atleast one billing charge must be selected.");
          return;
        }
        this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(popRes=> {
          if(popRes == 'yes'){
            this.saveAPICall(isPreview);
          } 
        });
      }
      
    }
  }
  saveAPICall(isPreview){
    var woObj = Object.assign({}, this.bulkWriteOffForm.getRawValue());
    woObj['preview_only'] = isPreview;
    if(!isPreview){
      if(!this.isSelectAll){
        woObj['billing_charge_ids'] = this.writeOffEntries.filter(x=> x.selected).map(x => x.BillingCharge.id).join(',');
      }
    }
    this.beforeSave(woObj);
    this.shareDataService.showHideLoader('show');
    this.writeOffEntries = [];
    this.billingService.updateBulkWriteOffPayments(woObj).subscribe(res=>{
      let response = res['response'];
      this.shareDataService.showHideLoader('hide');
      if(response.code == 0){
        if(isPreview){
          this.writeOffEntries = response.data;
        }else{
          this.form.group_code.setValue(null);
          this.form.reason_code.setValue(null);
          this.writeOffCompleted.emit(true);
          this.toasterService.success(response.msg);
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareDataService.showHideLoader('hide');
    });
  }

  beforeSave(obj){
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
    if(obj.location_id){
      obj.location_id = obj.location_id.id? obj.location_id.id : obj.location_id;
    }else{
      obj.location_id = '';
    }
   
    obj['payment_type'] = obj['group_code'] + obj['reason_code'];
    if(obj['billing_claim_status'] && obj['billing_claim_status'].length>0){
      obj['billing_claim_status'] = obj['billing_claim_status'].join(",");
    }
    if(isArray(obj['cpt_codes']) && obj['cpt_codes'].length>0){
      obj['cpt_codes'] =  obj['cpt_codes'].map(c=> c.id).join(',');
    }
    if(isArray(obj['encounter_ids']) && obj['encounter_ids'].length>0){
      obj['encounter_ids'] =  obj['encounter_ids'].map(c=> c.FormEncounter.id).join(',');
    }
    delete obj['is_billing_provider_individual'];
  }
  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  ngOnDestroy(){
    if(this.renderingProviderSubscription){
      this.renderingProviderSubscription.unsubscribe();
    }
  }
  openPatientPopup(popupRef) {
    this.popupSettings.patient = this.bulkWriteOffForm.get('pid').value;
    this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    this.popupSettings.modal.result.then(popupRes => {
    });
  }
  visitTypeList = [];
  getVisitTypeUtility(){
    var paramObj = {
      params: {
        response: 'list',
      }
    }
    this.visitTypeList = [];
    this.billingService.getVisitType(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.visitTypeList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  claimAdjustmentGroupCodes = [];
  claimAdjustmentGroupCodesOriginal = [];

  getGroupCodesUtilities() {
    var paramObj = { params: { cache: true } };
    this.claimAdjustmentGroupCodes = [];
    this.claimAdjustmentGroupCodesOriginal = [];
    this.settingService.getClaimAdjustmentGroupCodesUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.claimAdjustmentGroupCodes = response.data;
        this.claimAdjustmentGroupCodes = this.claimAdjustmentGroupCodes.filter(item => item.option_id !== "PR");
        this.claimAdjustmentGroupCodesOriginal = this.claimAdjustmentGroupCodes;
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  claimAdjustmentReasonCodes = [];
  getReasonCodesUtilities() {
    var paramObj = { params: {} };
    this.claimAdjustmentReasonCodes = [];
    this.settingService.getClaimAdjustmentReasonCodesUtilities(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.claimAdjustmentReasonCodes = [];
        response.data.forEach(element => {
          if (this.WriteOffReasonCodes.indexOf(element.option_id) == -1)
            this.claimAdjustmentReasonCodes.push(element);
        });
      }else{
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  othAdjustmentReasonCodes = [];
  getOthAdjustmentReasonCodes() {

    var paramObj = { params: { type: "OTH" } };
    this.othAdjustmentReasonCodes = [];
    this.settingService.getAdjustmentCodeLookup(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.othAdjustmentReasonCodes = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  groupWiseReasonCodes = [];
  onGroupCodeChange(evt){
    if(evt && evt['option_id']){
      let reasonCodesArr = Object.assign([],this.claimAdjustmentReasonCodes);
      if(evt['option_id'] == 'OTH'){
        this.groupWiseReasonCodes= this.othAdjustmentReasonCodes;
      }else{
        this.groupWiseReasonCodes = reasonCodesArr.filter(function(ele){
          return ele['option_value'] == '1';
        });
      }
    }else{  
      this.groupWiseReasonCodes= [];
    }
    this.bulkWriteOffForm.get('reason_code').reset();
  }
  balanceUpdated(){
    let minPlan = this.form.min_plan_balance.value;
    let maxPlan = this.form.max_plan_balance.value;
    let minPatient = this.form.min_patient_balance.value;
    let maxPatient = this.form.max_patient_balance.value;
    let encounterID = this.form.encounter_ids.value;
    let pid = this.form.pid.value;

    if(minPlan || maxPlan){
      this.form.min_plan_balance.setValidators([Validators.required,Validators.min(0.01)]);
      this.form.max_plan_balance.setValidators([Validators.required,Validators.min(0.01)]);
      // this.form.min_patient_balance.setValidators([Validators.min(0.01)]);
      // this.form.max_patient_balance.setValidators([Validators.min(0.01)]);

      this.form.min_patient_balance.disable();
      this.form.max_patient_balance.disable();
      this.setGroupCodeList('plan');
    }else if(minPatient || maxPatient){
      this.form.min_patient_balance.setValidators([Validators.required,Validators.min(0.01)]);
      this.form.max_patient_balance.setValidators([Validators.required,Validators.min(0.01)]);
      // this.form.min_plan_balance.setValidators([Validators.min(0.01)]);
      // this.form.max_plan_balance.setValidators([Validators.min(0.01)]);

      this.form.min_plan_balance.disable();
      this.form.max_plan_balance.disable();
      this.setGroupCodeList('patient');
    }else{
      this.form.min_patient_balance.enable();
      this.form.max_patient_balance.enable();
      this.form.min_plan_balance.enable();
      this.form.max_plan_balance.enable();

      this.form.min_plan_balance.setValidators([Validators.required,Validators.min(0.01)]);
      this.form.max_plan_balance.setValidators([Validators.required,Validators.min(0.01)]);
      this.form.min_patient_balance.setValidators([Validators.required,Validators.min(0.01)]);
      this.form.max_patient_balance.setValidators([Validators.required,Validators.min(0.01)]);
      this.setGroupCodeList('plan');
    }
    this.form.min_plan_balance.updateValueAndValidity();
    this.form.max_plan_balance.updateValueAndValidity();
    this.form.min_patient_balance.updateValueAndValidity();
    this.form.max_patient_balance.updateValueAndValidity();

    this.form.group_code.reset();
    this.form.reason_code.reset();
  }
  planLookupList = [];
  getPlanLookupUtility(){
    var paramObj = {
      params: {
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all'
      }
    }
    this.planLookupList = [];
    this.settingService.insurancePlanLookup(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        this.planLookupList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  claimInsuranceList = [];
  getInsuranceTypeUtilities(){
    var paramObj = { params : {cache : true,is_ipms : true}};
    this.claimInsuranceList = [];
    this.settingService.getInsuranceTypeUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.claimInsuranceList = response.data;
      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  dosDateSelected(){
    if(!this.form.dos_from.value){
      this.form.dos_to.reset();
    }
  }
  claimStatusList = [];
  getBillingClaimStatuses(){
    var paramObj = { params : {}};
    this.claimStatusList = [];
    this.settingService.getClaimStatusUtilities(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.claimStatusList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  selectedChargeProcedures = [];
  totalChargeAmount = 0;
  openChargeDetail(charge,popupRef){
    this.totalChargeAmount = 0;
    this.selectedChargeProcedures = charge;
    this.selectedChargeProcedures.map(cpt=>{
      this.totalChargeAmount = this.totalChargeAmount + parseFloat(cpt.charge_amount);
    })
    this.modalService.open(popupRef, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }
  setGroupCodeList(type){
    if(type == 'patient'){
      let idx = this.claimAdjustmentGroupCodesOriginal.findIndex(i=>i.option_id == 'OTH');
      if(idx>-1){
        let OTHObj = Object.assign({},this.claimAdjustmentGroupCodesOriginal[idx]);
        this.claimAdjustmentGroupCodes = [];
        this.claimAdjustmentGroupCodes.push(OTHObj);
      }

    }else{
      this.claimAdjustmentGroupCodes = Object.assign([],this.claimAdjustmentGroupCodesOriginal);
    }
  }
  selectAll(){
    this.isSelectAll = !this.isSelectAll;
    if(this.isSelectAll){
      this.writeOffEntries.forEach(element => {
        element.selected = true
      });
    }
    else{
      this.writeOffEntries.filter(x => x.selected).map(x =>x.selected = false);
    }
  }
  selectItem(item,evt){
    item.selected = !item.selected;
    if(this.writeOffEntries.filter(x => x.BillingCharge.id).length == this.writeOffEntries.filter(x => x.BillingCharge.id  && x.selected == true).length){
      this.isSelectAll = true;
    }else{
      this.isSelectAll = false;
    }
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

    let control:any = this.bulkWriteOffForm.get('cpt_codes');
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


  loadEncounterIDSearch(){
    this.encounters$ =  this.encounterIDLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getEncounterIDList(term)
      )
    )

  }
  getEncounterIDList(key){
    if(key){
      if(key.length>=3){
        this.encounterIDLookupLoader = true
        let queryParams:any = {
        }
        var result = this.settingService.getEncounterIDLookup({},key);
        return result.pipe(
          tap((res) => {
            this.encounterIDLookupSearchFailed = false;
            this.encounterIDLookupLoader = false;
            return res;
          }),
          catchError(() => {
            this.encounterIDLookupSearchFailed = true;
            this.encounterIDLookupLoader = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onFocusOutEncounterID(selectRef : NgSelectComponent){
    let control:any = this.bulkWriteOffForm.get('encounter_ids');
    if(control.value){
      if(
        (isArray(control.value) ||  
        typeof control.value == 'undefined') &&
        control.dirty
      ){
        this.encounterIDLookupLoader = false;
        this.encounterIDLookup$.next(null);
        selectRef.filterValue = null;
      }
    }else{
      control.reset();
      this.encounterIDLookupLoader = false;
      this.encounterIDLookup$.next(null);
      selectRef.filterValue = null;
    }
    
  }
  onChangeEncounterID(){
    this.encounterIDLookup$.next(null);
  }
}
