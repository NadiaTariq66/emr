import { Component, ComponentFactoryResolver, OnDestroy, OnInit, ViewContainerRef,ElementRef, ViewChild, Input, Output,EventEmitter } from '@angular/core';
import { NgbDateParserFormatter, NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AdvanceSearchTemplateService, api_params, PatientService, ShareDataService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
import { PatientEligibility } from 'src/app/shared/models/PatientEligibility';
import { ErrorBenifit } from 'src/app/shared/models/PatientEligibility/BenifitError';
import { EligibilityBenifit } from 'src/app/shared/models/PatientEligibility/EligibilityBenifit';
import { OtherBenifits } from 'src/app/shared/models/PatientEligibility/OtherBenifits';
import { Payer } from 'src/app/shared/models/PatientEligibility/Payer';
import { Provider } from 'src/app/shared/models/PatientEligibility/Provider';
import { Subscriber } from 'src/app/shared/models/PatientEligibility/Subscriber';
import { Practice } from 'src/app/shared/models/Practice';
import { pagination_setting } from 'src/environments/environment';
import { isArray } from 'util';

@Component({
  selector: 'app-patients-eligibility-listing',
  templateUrl: './patients-eligibility-listing.component.html',
  styleUrls: ['./patients-eligibility-listing.component.css']
})
export class PatientsEligibilityListingComponent implements OnInit {
  @ViewChild('eligibilityDetailVew') eligibilityDetailPopup: ElementRef;
  @Input() isCheckEligibility:boolean = false;
  @Input() pid:string = '';
  @Input() insurance_plan_id:string = '';
  @Input() eligibilityFormValue:any = {};
  @Output() isVerifyEligibility = new EventEmitter<any>();
  modalConfig : NgbModalOptions = {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false};
  eligibilityHistoryList : Array<PatientEligibility> = [];
  searchType : string = 'all';
  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1;
  eligibilitySearchField = '';
  searchForm:any;
  popupSettings :any = {view:'popup'};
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
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit,
    response :'detailed',
  };
  searchOptions: any = {
    clearForm: 0,
    url: api_params.GET_ELIGIBILITY_HISTORIES_URL,
    fields: [
      {
        label: 'Patient',
        name: 'pid',  
        value: '',
        type: 'template',
        template_name: 'patientSearch'
      },
      { 
        label:'Provider',
        name:'provider_id',
        value:'',
        type:'template',
        template_name:'providerTemplate',
        provider_type:'rendering',
        isMultiple:true
      },
      {
        type:'lookup',
        name:'service_type_code',
        label:'Service Type Code',
        options: [],
        lookupUrl:'GET_ELIGIBILITY_SERVICE_TYPES_URL'
      },
      {
        label: 'DOS',
        name: 'dos',
        value: '',
        type: 'datepicker',
      },
      { 
        label:'Plan',
        name:'plan_id',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        params:{
        response:'detailed',
        self_pay_required: true,
        ipms:true,
        plan_type:'all'
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true
        }
      },
      {
        type:'select',
        name:'status',
        label:'Status',
        value:'',
        options:[
          {label:'All',value:null},
          {label:'Initial',value:'initial'},
          {label:'Waiting',value:'waiting'},
          {label:'Accepted',value:'accepted'},
          {label:'Failed',value:'failed'},
          {label:'Rejected',value:'rejected'}
        ]
      },
      {
        label: 'Eligibility Date',
        name: 'eligibility_date',
        value: '',
        type: 'datepicker',
      },
      {
        type:'lookup',
        name:'priority',
        label:'Priority',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_INSURANCE_TYPES_URL'
      },
      {
        type:'select',
        name:'active_insurance',
        label:'Insurance Status',
        value:localStorage.getItem('current_practice_id') == "450" ? 'true' : '',
        options:[
          {label:'All',value:null},
          {label:'Active',value:'true'},
          {label:'Inactive',value:'false'}
        ]
      }
    ]
  };
  patientObj = {
    subscriber_name : '',
    gender : '',
    dob : '',
    address : '',
    relationship : ''
  };
  headerInfoObj = {
    Status : '',
    EligibilityDate : '',
    EligibilityStatus : false,
    ServiceTypeName : ''
  };
  payerObj = new Payer('','','');
  primaryCareProvider = {
    pcp_name : '',
    service_provider : '',
    npi : ''
  };
  subscriberObj = new Subscriber('','','','','','','');
  providerObj = new Provider('','','','');
  errorKeys = [];
  benifitErrors =  {} as any;
  otherBenifitKeys = [];
  otherBenifits : OtherBenifits =  {} as any;
  otherBenifitMsgStatus : any  = {}
  serviceTypeBenifitKeys = [];
  serviceTypeBenifits : OtherBenifits =  {} as any;
  serviceBenifitMsgStatus : any  = {};
  panelCollapsedState : boolean = false;
  otherPanelCollapsedState : boolean = false;
  errorPanelCollapsedState : boolean = false;
  btnQuickLinksStatus = true;
  isAuditLogEnabled:boolean = false;
  current_practice_id;
  subscriber_coverageObj = null;
  alertKeys = [];
  benifitAlerts =  {} as any;
  alertPanelCollapsedState : boolean = false;
  constructor(private shareData : ShareDataService,
    private patientService : PatientService,
    private toasterService : ToastrService,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private modalService : NgbModal,
    private dateParser : NgbDateParserFormatter ,) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    if(this.current_practice_id == '450'){
      this.defaultOptions['active_insurance'] = 'true';
    }
    if(this.pid != '') {
      this.advancedSearchParams.pid = this.pid;
      /*1-Remove Patient Control from Advance Search Options when 
          Eligibility is opened from Insurance and Ledger Accounts Screen.
        2-Only Selected Patient's Eligibilities will.*/
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="pid")[0], 0)
        ,1);
        
        this.searchOptions.fields.splice(
          this.searchOptions.fields.indexOf(
          this.searchOptions.fields.filter(x=>x.name=="plan_id")[0], 0)
        ,1);
        
    }
   this.searchEligibilityHistory();
    this.setTemplateRefs();
    this.subscribeCurrentPractice();
  }
  
  setTemplateRefs(){
    this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef).subscribe(res=>{
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }
 
  getFormObject(formData){
    this.searchForm = formData;
  }
  searchkeywordEligibilities(){
    this.searchType= "keyword";
    this.searchEligibilityHistory(1,true);
  }
  searchEligibilityHistory(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed'
      }
    }
   
    if(this.pid != '') {
      paramObj.params['pid'] = this.pid;
    }
    if(this.insurance_plan_id != '') {
      paramObj.params['plan_id'] = this.insurance_plan_id;
    }
    if(searchKeyword==true){
      paramObj.params['keyword'] = this.eligibilitySearchField;
    }else{
      if(this.current_practice_id == '450'){
        paramObj.params['active_insurance'] = 'true';
      }
    }
    this.eligibilityHistoryList = [];
    this.shareData.showHideLoader('show');
    this.patientService.getEligibilityHistoryList(paramObj).subscribe(res=>{
      var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.fillObject(response);
      //  console.log('Eligibile List:',this.eligibilityHistoryList[0]);

        }
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  fillObject(response) {
    this.eligibilityHistoryList = [];
    response.data.patient_eligibilities_history.forEach(history => {
      let eHistory = new PatientEligibility(
        history['PatientEligibility']['id'],
        history['PatientEligibility']['comments'],
        history['PatientEligibility']['control_number'],
        history['PatientEligibility']['copay'],
        history['PatientEligibility']['created'],
        history['PatientEligibility']['created_by'],
        history['PatientEligibility']['deductible'],
        history['PatientEligibility']['dos'],
        history['PatientEligibility']['eq_service'],
        history['PatientEligibility']['insurance_plan_name'],
        history['PatientEligibility']['patient_name'],
        history['PatientEligibility']['provider_name'],
        history['PatientEligibility']['status'],
        history['PatientEligibility']['insurance_type'],
        history['PatientEligibility']['type_name'],
        history['PatientEligibility']['policy_no'],
        history['PatientEligibility']['eligibility_status'],
        history['PatientEligibility']['insurance_plan_type'],
        history['PatientEligibility']['full_name'],
        history['PatientEligibility']['cpts']
        );

        this.eligibilityHistoryList.push(eHistory);
    });
  }
  verifyEligibility(){
      this.isVerifyEligibility.emit(true);
      
       var paramObj = {params:{}};
       var insurance_plan_id = this.eligibilityFormValue.insurance_plan.id?this.eligibilityFormValue.insurance_plan.id : this.eligibilityFormValue.insurance_plan;
        paramObj.params['clearing_house_id'] = this.eligibilityFormValue.clearing_house_id?this.eligibilityFormValue.clearing_house_id : '';
        paramObj.params['dos'] = this.dateParser.format(this.eligibilityFormValue.dos);
        paramObj.params['dos'] = convertDate(paramObj.params['dos']);
        paramObj.params['location_id'] = this.eligibilityFormValue.location_id.id ? this.eligibilityFormValue.location_id.id : this.eligibilityFormValue.location_id;
        paramObj.params['eq_service'] = this.eligibilityFormValue.service_type.id?this.eligibilityFormValue.service_type.id:this.eligibilityFormValue.service_type;
        if(this.eligibilityFormValue.provider_id.User){
          paramObj.params['provider_id'] = this.eligibilityFormValue.provider_id.User.id;

        }else{
          paramObj.params['provider_id'] = this.eligibilityFormValue.provider_id;

        }
        if(isArray(this.eligibilityFormValue['cpt_codes']) && this.eligibilityFormValue['cpt_codes'].length>0){
          this.eligibilityFormValue['cpt_codes'] =  this.eligibilityFormValue['cpt_codes'].map(c=> c.id).join(',');
        }
        paramObj.params['cpts'] = this.eligibilityFormValue.cpt_codes?this.eligibilityFormValue.cpt_codes : '';
        paramObj.params['patient[]'] = decodeURI(this.pid+'~'+insurance_plan_id);

      //  console.log('this.eligibilityFormValue:',paramObj);
      this.shareData.showHideLoader('show');

      this.patientService.checkEligibility(paramObj).subscribe(res=>{
        // console.log('Verifying Eligibility:',res);
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        
        if(response.code==0){

          //To upadate then Eligibility History List in Popup
          this.searchEligibilityHistory();

          if(response.data){
            if(response.data['patient_eligibility_detail'] && response.data['patient_eligibility_detail']['errors'] && typeof response.data['patient_eligibility_detail']['errors'] == 'string'){
              this.toasterService.error(response.data['patient_eligibility_detail']['errors']);
              return;
            }else{
              this.modalService.open(this.eligibilityDetailPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
              this.setEligibilityData(response);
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

  }
  getEligibilityHistory(eHistory){
    if(eHistory['id']){

      if(eHistory['status'] == 'Failed')
      {
        this.toasterService.error(eHistory['comments']);
        return;
      }

      var paramsObj = {params:{
        eligibility_id : eHistory['id']
      }}
      this.shareData.showHideLoader('show');

      this.patientService.getEligibilityHistory(paramsObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){

            if(response.data['patient_eligibility_detail']){
              this.setEligibilityData(response);
            }

          }
          // windowClass:'responsive-modal'
          this.modalService.open(this.eligibilityDetailPopup , {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
        }
        else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });

    }

    
  }
  setEligibilityData(response){
    this.patientObj = {
      subscriber_name : '',
      gender : '',
      dob : '',
      address : '',
      relationship : ''
    };
    this.headerInfoObj = {
      Status : '',
      EligibilityDate : '',
      EligibilityStatus : false,
      ServiceTypeName : ''
    };
    this.payerObj = new Payer('','','');
    this.primaryCareProvider = {
      pcp_name : '',
      service_provider : '',
      npi : ''
    };
    this.subscriberObj = new Subscriber('','','','','','','');
    this.providerObj = new Provider('','','','');
    this.errorKeys = [];
    this.benifitErrors =  {} as any;
    this.otherBenifitKeys = [];
    this.otherBenifits =  {} as any;
    this.otherBenifitMsgStatus = {}
    this.serviceTypeBenifitKeys = [];
    this.serviceTypeBenifits =  {} as any;
    this.serviceBenifitMsgStatus = {};
    this.subscriber_coverageObj = null;
    this.alertKeys = [];
    this.benifitAlerts =  {} as any;

    if(response.data['patient_eligibility_detail']['patient']){
      this.patientObj = response.data['patient_eligibility_detail']['patient'];

    }
    if(response.data['patient_eligibility_detail']['HeaderInfo']){
      this.headerInfoObj = response.data['patient_eligibility_detail']['HeaderInfo'];

    }
    if(response.data['patient_eligibility_detail']['payer']){
      var payer = response.data['patient_eligibility_detail']['payer'];
      this.payerObj = new Payer(
        payer['contact'],
        payer['payer_id'],
        payer['payer_name'],
       
      );
     // console.log('PPP payer:', this.payerObj);
    }
    if(response.data['patient_eligibility_detail']['primary_care_provider']){
      var primary = response.data['patient_eligibility_detail']['primary_care_provider'];
      this.primaryCareProvider   = primary;
      // console.log('PPP payer:', this.payerObj);
    }
    if(response.data['patient_eligibility_detail']['subscriber']){
      var subscriber = response.data['patient_eligibility_detail']['subscriber'];
      this.subscriberObj = new Subscriber(
        subscriber['address'],
        subscriber['dob'],
        subscriber['gender'],
        subscriber['group_number'],
        subscriber['member_id'],
        subscriber['relationship'],
        subscriber['subscriber_name'],
      );
    }
    if(response.data['patient_eligibility_detail']['provider']){
      var provider = response.data['patient_eligibility_detail']['provider'];
      this.providerObj = new Provider(
        provider['contact'],
        provider['npi'],
        provider['provider_name'],
        provider['specialty'],
      );
    }
    //if(response.data['patient_eligibility_detail']['eligibility_or_benefit_information']){
    if(response.data['patient_eligibility_detail']['errors']){
      var error_info = response.data['patient_eligibility_detail']['errors'];

      this.errorKeys= Object.keys(error_info);
      this.errorKeys.forEach(keyVal=>{
        this.benifitErrors[keyVal] = [];
        error_info[keyVal].forEach(error => {
          var obj = new ErrorBenifit(
            error['error_description'],
            error['error_type'],
            error['followup_action'],
            error['reject_reason']
            );
            this.benifitErrors[keyVal].push(obj);

          
        });


      })



    }
    if(response.data['patient_eligibility_detail']['benefits_list']){
       var benefit_info = response.data['patient_eligibility_detail']['benefits_list'];
      //console.log('KeyList:',keys);
      if(benefit_info['other_benefits']){
        this.otherBenifitKeys= Object.keys(benefit_info['other_benefits']);
        this.otherBenifitKeys.forEach(keyVal=>{
          this.otherBenifits[keyVal] = [];
          let msgCount = 0;
          this.otherBenifitMsgStatus[keyVal] = {}
          //this.oth  erBenifitMsgStatus = {}
          benefit_info['other_benefits'][keyVal].forEach(val=>{
            let benifit_date = val['benefit_date']? val['benefit_date'] : "";
            var obj = new EligibilityBenifit(
              val['amount_quantity'],
              benifit_date,
              val['coverage_level_code'],
              val['description'],
              val['insurance_type'],
              val['in_plan_network_indicator'],
              val['procedure_code'],
              val['service_types'],
              val['authorization'],
              val['message'],
              val['payer_name'],
            );
            if(obj.message || (obj.payer_name && obj.payer_name!='')){
              this.otherBenifitMsgStatus[keyVal][msgCount] = false;
            }
            obj.message = obj.message? obj.message.split('\\n') : [];
            this.otherBenifits[keyVal].push(obj);
            msgCount++;

          });

        });
        // console.log('OtherBenifit Err:',this.otherBenifits);

      }
      if(benefit_info['service_type_benefits']){
        this.serviceTypeBenifitKeys = Object.keys(benefit_info['service_type_benefits']);
        this.serviceTypeBenifitKeys.forEach(keyVal=>{
          this.serviceTypeBenifits[keyVal] = [];
          let msgCount = 0;
          this.serviceBenifitMsgStatus[keyVal] = {}
          benefit_info['service_type_benefits'][keyVal].forEach(val=>{
            let benifit_date = val['benefit_date']? val['benefit_date'] : "";
            var obj = new EligibilityBenifit(
              val['amount_quantity'],
              benifit_date,
              val['coverage_level_code'],
              val['description'],
              val['insurance_type'],
              val['in_plan_network_indicator'],
              val['procedure_code'],
              val['service_types'],
              val['authorization'],
              val['message'],
              val['payer_name'],
            );
            if(obj.message || obj.payer_name){
              this.serviceBenifitMsgStatus[keyVal][msgCount] = false;

            }
            obj.message = obj.message?obj.message.split('\\n') : [];
            this.serviceTypeBenifits[keyVal].push(obj);
            msgCount++;


          });

        });
      }

    }
    if(response.data['patient_eligibility_detail']['subscriber_coverage']){
      this.subscriber_coverageObj = response.data['patient_eligibility_detail']['subscriber_coverage'];
    }
    if(response.data['patient_eligibility_detail']['alerts']){
      var alerts_info = response.data['patient_eligibility_detail']['alerts'];

      this.alertKeys= Object.keys(alerts_info);
      this.alertKeys.forEach(keyVal=>{
        this.benifitAlerts[keyVal] = [];
        if(keyVal != 'Other Payer Exist'){
          alerts_info[keyVal].forEach(alert => {
          this.benifitAlerts[keyVal].push(alert);
          });
        }
      })
    }

  }
  viewFile(id,type,popupRef)
  {
      var paramObj = {params:{
        id: id
      }};
      this.shareData.showHideLoader('show');
      this.patientService.getEligibilityHistoryList(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){
            var item = response.data.patient_eligibilities_history ? response.data.patient_eligibilities_history.PatientEligibility : null;
            if(item)
            {
              this.popupSettings.Title = 'View EDI ' + type;
              if(type == '270')
                this.popupSettings.EDIString = item.str_270;
              else
                this.popupSettings.EDIString = item.str_271;
  
              if(this.popupSettings.EDIString)
                this.popupSettings.modal =  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
              else
                this.toasterService.info('No EDI file found.');
            }
          }
        }
        else
           this.toasterService.error(response.msg);

      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  }
  panelCollapsed(event){
    if(event.nextState){
      this.panelCollapsedState = true;
    }else{
      this.panelCollapsedState = false;


    }

    }
    otherPanelCollapsed(event){
    if(event.nextState){
      this.otherPanelCollapsedState = true;
    }else{
      this.otherPanelCollapsedState = false;


    }

    }
  errorPanelCollapsed(event){
    if(event.nextState){
      this.errorPanelCollapsedState = true;
    }else{
      this.errorPanelCollapsedState = false;
    }

    }
    collapseBenifitStatus(benifit_type,type , count){
      // console.log('Type:',type);
      // console.log('Count:',count);
      if(benifit_type=='other_benifit'){
        this.otherBenifitMsgStatus[type][count] = !this.otherBenifitMsgStatus[type][count]
      // console.log('Value:',this.otherBenifitMsgStatus[type][count]);

      }else if(benifit_type=='service_benifit'){
        this.serviceBenifitMsgStatus[type][count] = !this.serviceBenifitMsgStatus[type][count]
      // console.log('Value:',this.serviceBenifitMsgStatus[type][count]);

        
      }

    }
  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchEligibilityHistory();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        
        this.pagination.collectionSize = res['meta']['total']
        this.pagination.page = res['meta']['page'];
        this.fillObject(res);
      }else if(res.code == -1){
        this.eligibilityHistoryList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }
  checkKeywordSearch(event){
    if(this.eligibilitySearchField=="" && event.key!="Enter"){
      this.searchEligibilityHistory(1,true);
    }
  }
  clearKeywordSearch(){
    this.eligibilitySearchField="";
    this.searchEligibilityHistory(1,true);
  }

  loadEligibilityHistoryListing(pageNo){
    if(this.searchType=='all'){
      this.searchEligibilityHistory(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchEligibilityHistory(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }
  ngOnChanges(changes){
    if(this.isCheckEligibility) {
      this.verifyEligibility();
    }
  }

  openAuditLog(popupRef){
        this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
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
          this.isAuditLogEnabled = this.currentPractice['is_audit_log_enabled'];
        }
      })
    }
/******************************************************/

/************************
    EXPORT EXCEL
   **********************/
    advanceSearchFilters = {};
    getAdvanceSearchFormValue(val){
    let formValue = Object.assign({},val);
    delete formValue['page'];
    delete formValue['limit'];

    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }

  exportAsCSV(){
    if(Object.keys(this.advanceSearchFilters).length === 0 || (this.advanceSearchFilters && !this.advanceSearchFilters['eligibility_date'])) {
      this.toasterService.error('Please select eligibility date first');
      return;
    }
    let paramObj = {
      params : Object.assign({},this.advanceSearchFilters),
      responseType:'blob'
    }
     
    paramObj.params['isformatedResponse'] = true;
    paramObj.params['is_excel'] = 1;
     if(this.pid != '') {
      paramObj.params['pid'] = this.pid;
    }
    if(this.insurance_plan_id != '') {
      paramObj.params['plan_id'] = this.insurance_plan_id;
    }
    if(this.eligibilitySearchField){
      paramObj.params['keyword'] = this.eligibilitySearchField;
    }
    this.shareData.showHideLoader('show');
    this.patientService.getEligibilityHistoryList(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      if(res['response']){
          this.toasterService.error(res['response']['msg']);
          return;
      }
      this.shareData.downloadFile(res,'Patient Eligibility');
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  objectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
 }
 alertPanelCollapsed(event){
    if(event.nextState){
      this.alertPanelCollapsedState = true;
    }else{
      this.alertPanelCollapsedState = false;
    }
  }
}
