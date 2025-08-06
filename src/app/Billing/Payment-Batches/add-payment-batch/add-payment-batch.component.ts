import { Component, OnInit, Input, Output, EventEmitter, ComponentFactoryResolver, ApplicationRef, Injector, EmbeddedViewRef, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { PatientService, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from '../../billing.service';
import { Batch } from 'src/app/shared/models/PatientPayments/batch';
import { convertDate } from 'src/app/shared/common/common-lib';
import { EobDetailComponent } from '../../ERA/eob-detail/eob-detail.component';
import { DISABLED } from '@angular/forms/src/model';
import { alphaNumericSpaceMask } from 'src/app/shared/masks/masks';
import { Subscription } from 'rxjs';
import { Practice } from 'src/app/shared/models/Practice';
import { AddProviderPaymentComponent } from 'src/app/batches/provider-payment/add-provider-payment/add-provider-payment.component';
import { environment } from 'src/environments/environment';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';

@Component({
  selector: 'app-add-payment-batch',
  templateUrl: './add-payment-batch.component.html',
  styleUrls: ['./add-payment-batch.component.css']
})
export class AddPaymentBatchComponent implements OnInit {

  @Input('view') view = 'template';
  @Input('check_number') check_number : any = null;
  @Input('check_date') check_date : any = null;
  @Input('plan') plan : any = {
    id:'',
    name:''
  };
  allowNegativeNumbersPatterns = { '0': { pattern: new RegExp('-|[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
  @Output('batchUpdated') batchUpdated = new EventEmitter<any>();
  @Input('batchID') batchID = '';
  @ViewChild('deleteProviderPaymentPopup') deleteProviderPaymentPopup;
  setting_storage_key = "payment-batch-list-setting";
  listSettingFlag = false
  formSubmitted = false;
  alphaNumericPatterns = alphaNumericSpaceMask();
  modeParamSubscription;
  field_max_length : Array <number> = [15];
  ChargesList = [];
  InsurancePlanList = [];
  eobParameters: any = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: 2, // Posted means no need to show Post Manualy Button
    trace_id : '',
    searchByTraceID : false
  };
  popupSettings: any = {};
  charge_id=0;
  selectMessage = "Please select a record first.";
  componentRef : any ;
  batchForm = this.fb.group({
    id : ['' , []],
    payment_batch_number : [{value : '',disabled : true} , []],
    check_number: ['', [Validators.required]],
    check_date: [null, [Validators.required]],
    check_amount : ['',[Validators.required]],
    batch_paid_amount : ['',[Validators.required]],
    plan_id : [null,[Validators.required]],
    plan : [null,[Validators.required]],
    description : ['',[]],
    is_active: [true,[]],
    posted_amount: [{
      value: 0.00,
      disabled: true
    }],
    unposted_amount: [{
      value: 0.00,
      disabled: true
    }],
    provider_payment_id : ['',[]],
    provider_payment_amount : [{
      value: 0.00,
      disabled: true
    },[]],
    provider_payment_paid : [false,[]],
    check_paid_amount : ['',[]],
    check_unpaid_amount : ['',[]],
    deposit_date: [null, []],
    deposit_method: [null, []],
  })
  get form(){
    return this.batchForm.controls;
  }
  isDentalEnabled = false;
  btnQuickLinksStatus = true;
  current_practice_id = localStorage.getItem('current_practice_id');
  selfPayCheckBox = false;
  constructor(
    private fb : FormBuilder,
    private billingService : BillingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private modalService: NgbModal,
    private componentFactoryResolver: ComponentFactoryResolver,
    private appRef: ApplicationRef,
    private injector: Injector,
    private patientService : PatientService,
    private settingService:SettingService,
  ) { }

  ngOnInit() {
    this.getBatchDepositMethodListOptions();
    this.getInsurancePlanList();

    if(this.check_number)
      this.form.check_number.setValue(this.check_number);

    if(this.check_date)
       this.form.check_date.setValue(this.shareData.convertDate(this.check_date,true));

    if(this.plan && this.plan.id){
      this.form.plan.setValue(this.plan);
      this.form.plan.disable();
    }
       

    if(this.view == 'template'){

      this.modeParamSubscription = this.route.queryParamMap.pipe().subscribe(p => {
        this.batchID = p.get('id');
        if(this.batchID){
          this.getPaymentBatch(this.batchID);
          // this.getPaymentBatchChargesList(this.batchID);
        }
      });

    }
    else if(this.batchID){
        this.getPaymentBatch(this.batchID);
        // this.getPaymentBatchChargesList(this.batchID);
    }
    this.subscribeCurrentPractice();
  }

  ngOnDestroy(){
    if(this.modeParamSubscription)
       this.modeParamSubscription.unsubscribe();

       this.destoryComponentRef();
       if(!this.listSettingFlag){
        this.shareData.clearLocalData(this.setting_storage_key);
      }
      if(this.currentPracticeSubscription){
        this.currentPracticeSubscription.unsubscribe();
      }
  }
  selected_era_transaction_id = '';
  getPaymentBatch(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.selected_era_transaction_id = '';
    this.billingService.SearchPaymentBatch(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.shareData.showHideLoader('hide');
          
          var data = response.data[0];
          if(data.deposit_date){
            data.deposit_date = this.shareData.convertDate(data.deposit_date,true);
          }
          if(!data.deposit_method){
            data.deposit_method = null;
          }
          var obj = new Batch(
            data.id,
            data.payment_batch_number,
            data.check_number,
            data.check_date,
            data.check_amount,
            data.batch_paid_amount,
            data.description,
            data.is_active,
            data.plan_id,
            data.check_paid_amount,
            null,
            data.deposit_date,
            data.deposit_method
          );
          this.batchForm.patchValue(obj);
          this.form.check_date.patchValue(this.dateParser.parse(obj.check_date));
          if(data.plan_id){
            var name = data['plan_name'];
            if(data['plan_id'] ==-1){
              name = "Patient";
              this.selfPayCheckBox = true;
            }
            this.form.plan.patchValue({
              id : data['plan_id'],
              name: name
            });
          }
          
          this.selected_era_transaction_id = data['era_transaction_id'];
          // Disable Check Amount for ERA Checks
          // if(data['era_transaction_id'] && data['era_transaction_id'] > 0)
          // {
          //   this.form.check_amount.disable();
          //   this.form.batch_paid_amount.disable();
          // }
          if(!data['provider_payment_amount']){
            data['provider_payment_amount'] = 0;
          }
          this.form.provider_payment_amount.setValue(data['provider_payment_amount']);
          this.form.provider_payment_id.setValue(data['provider_payment_id']);
          this.form.provider_payment_paid.setValue(data['provider_payment_paid']);
          this.getPaymentBatchChargesList(this.batchID);
          if (parseFloat(data.era_transaction_id) > 0) {
            this.form.check_number.disable();
          }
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

  getPaymentBatchChargesList(batch_id){
    var paramObj = {
      params : {
        id : batch_id
      }
    }
    this.shareData.showHideLoader('show');
    this.billingService.getPaymentBatchChargesList(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
          this.ChargesList = response.data ? response.data : [];
          var posted_amount=0.00;
          this.ChargesList.forEach(element => {
            posted_amount += parseFloat(element['paid_amount']?element['paid_amount']:0.00);
            element['charge_amount'] = element['charge_amount'] ? parseFloat(element['charge_amount']) : 0.00;
            element['paid_amount'] = element['paid_amount'] ? parseFloat(element['paid_amount']) : 0.00;
          });
          this.form.posted_amount.patchValue(posted_amount.toFixed(2));
         
          if(this.IS_ARIZONA_PRACTICE || this.IS_D_N_G_PRACTICE){
            const unposted_amount = ((parseFloat(this.form.check_amount.value ? this.form.check_amount.value : 0) - posted_amount).toFixed(2));
            this.form.unposted_amount.patchValue(unposted_amount);
          }else{
            if(this.form.provider_payment_id.value && !this.form.provider_payment_paid.value) {
              if(this.form.batch_paid_amount.value == this.form.check_paid_amount.value) {
                this.form.unposted_amount.patchValue(this.form.provider_payment_amount.value);
              }else {
                const unposted_amount = ((parseFloat(this.form.batch_paid_amount.value ? this.form.batch_paid_amount.value : 0) - posted_amount + (this.form.provider_payment_amount.value? this.form.provider_payment_amount.value : 0)).toFixed(2));
                this.form.unposted_amount.patchValue(unposted_amount);
              }
           }else {
              this.form.unposted_amount.patchValue(this.form.check_unpaid_amount.value);
              posted_amount = posted_amount - Number(this.form.provider_payment_amount.value);
              this.form.posted_amount.patchValue(posted_amount.toFixed(2));
           }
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

  savePaymentBatch(){

    this.formSubmitted = true;
    console.log("Payment Batch Form:",this.batchForm.getRawValue());
    if(this.batchForm.valid){

      //Get Raw Value is used to get disable value 
      var Obj = Object.assign({},this.batchForm.getRawValue());
      this.beforeSave(Obj);
      this.shareData.showHideLoader('show');
      this.billingService.SavePaymentBatch(Obj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          this.toasterService.success(response.msg);
          this.close();
          if(!response.data.check_unpaid_amount){
            response.data.check_unpaid_amount = response.data.check_amount;
          } 
          let selectedBatch = response.data;
          if(selectedBatch && selectedBatch['deposit_method']){
            if(this.batchDepositMethodList.length>0){
              let entry = this.batchDepositMethodList.filter(item=>item['option_id'] == selectedBatch['deposit_method'])[0];
              selectedBatch['deposit_method_title'] =( entry && entry['title'])? entry['title'] : '';
            }
          }
          this.batchUpdated.emit({data:selectedBatch});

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

beforeSave(obj) {

  if(obj.check_date){
    obj.check_date = this.dateParser.format(obj.check_date);
    obj.check_date = convertDate(obj.check_date);
  }else{
    obj.check_date = "";
  }
  if(obj.deposit_date){
    obj.deposit_date = this.dateParser.format(obj.deposit_date);
    obj.deposit_date = convertDate(obj.deposit_date);
  }else{
    obj.deposit_date = "";
  }
  if(!obj.deposit_method){
    obj.deposit_method = '';
  }

  if(obj.plan){
    obj.plan_id = obj.plan['id'];
  }
}

setFieldMaxLength(name, event)
{
  let val : String = this.form[name].value;
  val = val.toString();
  if(val){
    if(event && event.key=='.'){
      this.field_max_length[name] = 18;
      this.form[name].setValue(val+'.');
    }else if(val.indexOf('.')>-1){
      this.field_max_length[name] = 18;
    }else{
      this.field_max_length[name] = 15;
    }
  }else{
    this.field_max_length[name] = 15;
  }
}

  close(){

    if(this.view == 'template'){
      this.listSettingFlag = true;
      var data = this.shareData.getLocalData(this.setting_storage_key);
      let listSetting = data?data : {};
      listSetting['id'] = this.batchID
      this.shareData.setLocalData(this.setting_storage_key,listSetting);
      this.router.navigate(['billing/payment-batches']);
    }
  }

  viewEOBDetail(popupRef, era_claim_id = "") {
    this.eobParameters.era_claim_ids = '';
    this.eobParameters.trace_id = '';
    this.eobParameters.searchByTraceID = false;
    if(era_claim_id){
      this.eobParameters.era_claim_ids = era_claim_id;
      this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' }).result.then(res=>{
        if(res == 'close'){
          this.destoryComponentRef();
        }
      });
      this.appendComponentToBody(EobDetailComponent,[{
        key:'InputParameters',
        value:this.eobParameters
      }],'batch-eob');
    }
    else{
      this.toasterService.info(this.selectMessage);
    }

  }
  viewEOBDetailByTrasactionID(popupRef) {
    this.eobParameters.trace_id = '';
    this.eobParameters.era_claim_ids = '';
    if(this.selected_era_transaction_id && this.selected_era_transaction_id!='0'){
      this.eobParameters.trace_id = this.selected_era_transaction_id;
      this.eobParameters.searchByTraceID = true;
      this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' }).result.then(res=>{
        if(res == 'close'){
          this.destoryComponentRef();
        }
      });
      this.appendComponentToBody(EobDetailComponent,[{
        key:'InputParameters',
        value:this.eobParameters
      }],'batch-eob');
    }else{
      this.toasterService.info("No EOB attached with this batch.");
    }

  }

  viewFile(era_file_id, popupRef) {

    if(era_file_id)
    {
      var paramObj = {
        params: {
          id: era_file_id
        }
      };
  
      this.shareData.showHideLoader('show');
      this.billingService.searchERA(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
  
            this.popupSettings.EDIString = "";
            response.data.forEach(era => {
              this.popupSettings.EDIString += era.EraFile.file_text + " \n ";
            });
  
            this.popupSettings.Title = 'View ERA File';
            this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
  
          }
          else
            this.toasterService.info('No EDI file found.');
        }
        else
          this.toasterService.error(response.msg);
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    else {
      this.toasterService.info(this.selectMessage);
    }

    
  }

  // Add Component Dynamically to avoid Circular Dependency
  appendComponentToBody(component: any,params: any,selector_id) {
    // 1. Create a component reference from the component 
    this.componentRef = this.componentFactoryResolver
      .resolveComponentFactory(component)
      .create(this.injector);
    
      // Set params
      params.forEach(element => {
        this.componentRef.instance[element['key']] = element['value'];
      });

    // 2. Attach component to the appRef so that it's inside the ng component tree
    this.appRef.attachView(this.componentRef.hostView);
    
    // 3. Get DOM element from component
    const domElem = (this.componentRef.hostView as EmbeddedViewRef<any>)
      .rootNodes[0] as HTMLElement;
    
    // 4. Append DOM element to the body
    document.body.querySelector(`#${selector_id}`).appendChild(domElem);

  }


  destoryComponentRef(){
    //remove Conponent Ref from the component tree and from the DOM
    if(this.componentRef){
      this.appRef.detachView(this.componentRef.hostView);
      this.componentRef.destroy();
    }
  }

  OpenPatientPayment(charge){

    this.shareData.setLocalData("current-patient-payment", { payment_id : charge.payment_id });
    this.charge_id = charge.billing_charge_id;
    if(this.charge_id && this.charge_id>0){
      this.router.navigate(['/billing/patient-payment'], { queryParams: { id: this.charge_id,returnTo:'edit-payment-batch',record_id: this.batchID}});
    }
    else
      this.toasterService.error("Charge not found.")
    
 }


 getInsurancePlanList(){

  var paramObj = { 
    params:{
      response:'detailed',
      self_pay_required: true,
      ipms:true,
      cache : true
  }};

  this.patientService.getPlanListLookup(paramObj).subscribe(res=>{
    var response = res['response'];
    if(response.code==0){
      this.InsurancePlanList = response.data;
    }else{
    this.toasterService.error(response.msg);
    }
  },err=>{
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
  modelRef;
  openProviderPayment(popupRef){
    this.modelRef  = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });

    this.appendComponentToBody(AddProviderPaymentComponent,[{
      key : 'view',
      value : 'popup'
    },{key:'popupSettings',value:{
      provider_payment_id : this.form.provider_payment_id.value,
      provider_payment_paid : this.form.provider_payment_paid.value,
      plan_id : this.form.plan_id.value,
      plan_name : this.form.plan.value,
      trace_id : this.selected_era_transaction_id,
      modelRef : this.modelRef
    }},{
      key : 'isPLB',
      value : true
    }],'add-provider-payment');
    this.modelRef.result.then(res=>{
      if(res == 'close'){
        this.destoryComponentRef();
      }
    });
    this.componentRef.instance.onPaymentChange.subscribe((evt)=>{
      if(evt && evt.status){
        this.form.provider_payment_paid.setValue(true);
        if(this.batchID){
          this.getPaymentBatch(this.batchID);
        }
      }
    })
  }
     deleteStatements(){
      if(this.form.provider_payment_id.value){
        var paramObj = {id : this.form.provider_payment_id.value};
        this.modalService.open(this.deleteProviderPaymentPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
          if(res=='delete'){
            this.shareData.showHideLoader('show');

            this.settingService.removeProviderPaymentListing(paramObj).subscribe(res=>{
            var response = res['response'];
            this.shareData.showHideLoader('hide');
              if(response.code==0){
                this.toasterService.success(response.msg);
                this.modelRef.close();
                this.getPaymentBatch(this.batchID);
              }else{
                this.toasterService.error(response.msg);
                
              }
            },err=>{
              this.shareData.showHideLoader('hide');
              this.toasterService.error(err.message);


            });
          }
        }); 
      }
     
  }
  batchDepositMethodList = [];
  getBatchDepositMethodListOptions() {
    let paramObj = {
      params: {
        cache: true
      }
    }
    this.batchDepositMethodList = [];
    this.settingService.getBatchDepositMethodList(paramObj).subscribe(res => {
      let response = res['response'];
      if (response.code == 0) {
        this.batchDepositMethodList = response.data;
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.toasterService.error(err.message);
    });
  }
  get IS_ARIZONA_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id== PRACTICEIDs.ARIZONA_HEART_SPECIALIST)){
      return true;
    }else{
      return false;
    }
  }
  get IS_D_N_G_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && this.current_practice_id== PRACTICEIDs.D_AND_G_MEDICAL)){
      return true;
    }else{
      return false;
    }
  }
  openCharge(chargeId) {
    this.charge_id = chargeId;
    this.shareData.setLocalData('charge-open-from','payment-batch');
    if(this.charge_id && this.charge_id>0){
      this.router.navigate(['/billing/edit-charge'], { queryParams: { id: this.charge_id,record_id: this.batchID}});
    }
    else
      this.toasterService.error("Charge not found.")
  }
  updateErrorStatus(event) {

  }
}
