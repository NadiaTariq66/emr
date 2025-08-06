import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy, Input, ViewChild } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { api_params, AdvanceSearchTemplateService, ShareDataService, SettingService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from "../../../../environments/environment";
import { PusherService } from 'src/app/shared/services/pusher.service';
import { Subscription } from 'rxjs';
import { BillingReportsService } from 'src/app/shared/services/billing-reports-service/billing-reports.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-main-report',
  templateUrl: './main-report.component.html',
  styleUrls: ['./main-report.component.css'],
  providers : [BillingReportsService]
})
export class MainReportComponent implements OnInit,OnDestroy {
  btnQuickLinksStatus : boolean = true;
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
    limit:this.pagination.limit
  };
  defaultSearch = true;
  templateSubscription;
  searchForm:any;
  selectAllOptions : boolean = true;
  searchOptions:any = {
    clearForm:0,
    url:'',
    fields: [], is_multiple_dates: true
  };

  group_by = 'provider';
  @Input('name') name = '';
  @Input('label') reportLabel = '';
  reportList = [];
  patientArr = [];
  providerArr = [];
  locationArr = [];
  reportStructure = [];
  reportSummaryStructure = [];
  helperKeys = [];
  totalSummary = {};
  reportURL;
  envURL = this.shareData.getOrganizationBaseURL();
  token = localStorage.getItem('access_token');
  tzOffset = String(new Date().getTimezoneOffset());
  practice_id = localStorage.getItem('current_practice_id');
  actor_id = localStorage.getItem('user_id');
  searchParams = '';
  load_count = 0;
  IsFirstLoad=true;
  exportKey = 'export-to-excel';
  additionalButtons = [{
      key: this.exportKey,
      label: 'Export to Excel'
  }];
  popupSettings:any = {view:'popup'};
  defaultFilterPopupRef:any;
  defaultOptions : any = {};
  defaultReportFilters = {};
  @ViewChild('demographicsPopup') demographicsPopup;
  @ViewChild('chargePopup') chargePopup;
  @ViewChild('patientPaymentsPopup') patientPaymentsPopup;
  isReportExported:boolean = false;
  @Input('showSearchButton') showSearchButton = true;
  constructor(
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    public calenderService : NgbCalendar,
    private pusherService: PusherService,
    private modalService : NgbModal,
    private billingReportsService : BillingReportsService,
    private settingService : SettingService,
    private router: Router
  ) { }

  ngOnInit() {
    let reportFilters = this.getReportFilters();
    
    this.searchOptions['url'] = reportFilters['url'];
    this.searchOptions['fields'] = reportFilters['fields'];

    this.setTemplateRefs();
    this.subscribeServicingProviderStatus();
    this.pusherService.channel.bind('pms_billing_event', data => {
      console.log("before pusher data");
      console.log(data);
      console.log("after pusher data");
      if(data.component == 'demographics') {
        if(data.pid && data.pid!='')
          this.openPatientPopup(data.pid);
        else
          this.toasterService.error("Pid is missing.");
      }
      else if(data.component == 'billing_charge') {
        if(data.billing_charge_id && data.billing_charge_id!='')
          this.openChargePopup(data.billing_charge_id);
        else
          this.toasterService.error("Billing Charge Id is missing.");
      }
      else if(data.component == 'patient_payments') {
        if(data.billing_charge_id && data.billing_charge_id!='')
          this.openPatientPaymentsPopup(data.billing_charge_id);
        else
          this.toasterService.error("Billing Charge Id is missing.");
      }
    });
  }
  

  
  

  getFormObject(formData){
    this.searchForm = formData;
  }
  
  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.selectAllOptions = false;
        this.searchOptions = Object.assign({}, res.searchOptions);
      }else if(res.code == 0){
        this.reportList = res.data;
        if(res['meta']){
          this.pagination.collectionSize = res['meta']['total'];
          this.pagination.page = res['meta']['page'];          
        }
        this.group_by = res['search-params']?(res['search-params']['group_by'])?res['search-params']['group_by'] : 'provider' : 'provider';
        // this.prepareReportStructure();
      }else if(res.code == -1){
        this.toasterService.error(res.msg);
      }else if(res.url){
        this.makeReportUrl(res);
      }
    }
        
  }


 makeReportUrl(responseObj){
   if(!this.IsFirstLoad){
    this.shareData.showHideLoader('show');
    let urlString : string = '';
     if(responseObj && responseObj.params){
      responseObj.params['token'] = this.token;
      responseObj.params['tz'] = this.tzOffset;
      responseObj.params['actor_id'] = this.actor_id;
      responseObj.params['practice_id'] = this.practice_id;
      responseObj.params['datetime'] = new Date();
  
      this.addNames(responseObj);
      Object.keys(responseObj.params).forEach((key)=>{
        urlString = urlString + key + '=' + responseObj.params[key] + '&';
      });
      if(urlString!='' && urlString[urlString.length-1]=='&'){
        urlString = urlString.slice(0,urlString.length-1);
      }
      this.searchParams = responseObj;
      if(responseObj['additionalButtonKey'] && responseObj['additionalButtonKey'] == this.exportKey )
      {
        if(responseObj['isCallFromDateAlertPopup'] && responseObj['isCallFromDateAlertPopup'] == true){
          this.reportURL = '';
        }
        this.exportReport();
      }
      else{
        //this.shareData.showHideLoader('hide');
        // window.open(url,'blank','width=900,height=950');
        if(responseObj.url == "BillingReports/patientDemographicReport.json" || responseObj.url == "billing_reports/consolidatedBillingReport.json" || responseObj.url == "billing_reports/userActivityReport.json"
           || responseObj.url == "BillingReports/dos_aging_report.json"){
          //bcz we hide Preview option on Demographics Report, Consolidated Billing Report, User Activity Report and DOS Aging Report
          this.reportURL = '';
          this.shareData.showHideLoader('hide');
        }else{
          this.reportURL = this.envURL + responseObj.url + '?' + urlString + '#view=FitH' ;
        }
      }
     }
   }
   this.IsFirstLoad=false;
 }

 addNames(responseObj){
  console.log(this.searchOptions);
    Object.keys(responseObj.params).forEach((key)=>{
      if(responseObj.params[key] && responseObj.lookupList[key] &&  responseObj.lookupList[key].length>0 && this.searchOptions && this.searchOptions.fields && this.searchOptions.fields.length>0){
        var ids = responseObj.params[key].split(',');
        var names = [];
        let model = 'option_id';
        for(let i=0;i<this.searchOptions.fields.length;i++){
          if(this.searchOptions.fields[i].name == key){
            if(this.searchOptions.fields[i]['model']){
              model = this.searchOptions.fields[i]['model'];
            }
            break;
          }
        }
        names = this.getNames(responseObj.lookupList[key].filter(p=> ids.indexOf(p[model])>=0));
        if(names && names.length>0)
           responseObj.params[key+'_name'] = names.join(',');
      }else if(key=='pid'){
        responseObj.params[key +'_name'] = responseObj.params['patient_name'].name 
      }
    });
  
   }
 getNames(list){
   var names = [];
   list.forEach(element => {
     if(element.title){
       names.push(element.title)
     }
     else if(element.name){
       names.push(element.name);
     }
   });
   return names;
 }
  exportReport(is_svc=false){

  if(is_svc){
    this.searchParams['params']['file_type']='csv';
  }
  else{
    delete this.searchParams['params']['file_type'];
  }

  var url_='';
  if(this.name=='patient_aging_report')
    url_ = api_params.GET_PATIENT_AGING_EXCEL_REPORT;
  else if(this.name=='plan_aging_report')
    url_ = api_params.GET_PLAN_AGING_EXCEL_REPORT;
  else if(this.name=='daily_charges_report')
    url_ = api_params.GET_DAILY_CHARGES_EXCEL_REPORT;
  else if(this.name=='insurance_payments_report')
    url_ = api_params.GET_DAILY_PAYMENT_EXCEL_REPORT;
  else if(this.name=='cpt_analysis_report')
    url_ = api_params.GET_CPT_ANALYSIS_EXCEL_REPORT;
  else if(this.name=='copay_report')
    url_ = api_params.GET_COPAY_EXCEL_REPORT;
  else if(this.name=='revenue_by_provider_report')
    url_ = api_params.GET_REVENUE_BY_PROVIDER_EXCEL_REPORT;
  else if(this.name=='check_summary_report')
    url_ = api_params.GET_CHEQUE_SUMMARY_EXCEL_REPORT;
  else if(this.name=='claim_level_aging_report')
    url_ = api_params.GET_CLAIM_LEVEL_AGING_EXCEL_REPORT;
  else if(this.name=='procedure_level_aging_report')
    url_ = api_params.GET_PROCEDURE_AGING_LEVEL_REPORT;
  else if(this.name=='charges_verification_report')
    url_ = api_params.GET_CHARGES_VERIFICATION_EXCEL_REPORT;
  else if(this.name=='ar_analysis_report')
    url_ = api_params.GET_AR_ANALYSIS_EXCEL_REPORT;
  else if(this.name=='patient_payments_report')
    url_ = api_params.GET_DAILY_PAYMENT_EXCEL_REPORT;
  else if(this.name == 'practice_summary_report')
    url_ = api_params.GET_PRACTICE_SUMMARY_EXCEL_REPORT
  else if(this.name == 'patient_adjustments_report')
    url_ = api_params.GET_PATIENT_ADJUSTMENTS_EXCEL_REPORT
  else if(this.name=='demographics_report')
    url_ = api_params.GET_PATIENT_DEMOGRAPHICS_EXCEL_REPORT;  
  else if(this.name == 'revenue_by_financial_class_report')
    url_ = api_params.GET_PRACTICE_COLLECTION_EXCEL_REPORT;
  else if(this.name == 'aging_by_cpt_codes_report')
    url_ = api_params.GET_AGING_BY_CPT_CODES_EXCEL_REPORT;
  else if(this.name == 'transaction_report')
    url_ = api_params.GET_TRANSACTION_EXCEL_REPORT;
  else if(this.name == 'net_collection_by_financial_class_report')
    url_ = api_params.GET_NET_COLLECTION_EXCEL_REPORT;
  else if(this.name == 'charges_count_by_financial_class_report')
    url_ = api_params.GET_CHARGES_COUNT_BY_FC_EXCEL_REPORT;
  else if(this.name == 'aging_by_financial_class_report')
    url_ = api_params.GET_AGING_BY_FC_EXCEL_REPORT;
  else if(this.name == 'daily_collection_report')
    url_ = api_params.GET_DAILY_COLLECTION_EXCEL_REPORT;
  else if(this.name == 'consolidated_billing_report')
    url_ = api_params.GET_CONSOLIDATED_BILLING_EXCEL_REPORT;
  else if(this.name == 'user_activity_report')
    url_ = api_params.GET_USER_ACTIVITY_EXCEL_REPORT;
  else if(this.name == 'dos_aging_report')
    url_ = api_params.GET_DOS_AGING_EXCEL_REPORT;
  else if(this.name=='ccm_consolidated_report')
    url_ = api_params.GET_CCM_CONSOLIDATED_EXCEL_REPORT;
  else if(this.name=='claim_summary_report')
    url_ = api_params.GET_CLAIM_SUMMARY_EXCEL_REPORT;
  else if(this.name=='fpar_financial_report')
    url_ = api_params.GET_FPAR_FINANCIAL_REPORT_URL;
  else if(this.name=='total_adjustment_report')
    url_ = api_params.GET_TOTAL_ADJUSTMENT_REPORT;
  else if(this.name=='patient_active_admission_report')
    url_ = api_params.GET_PATIENT_ACTIVE_ADMISSION_REPORT_URL;
    if(url_){
      this.shareData.showHideLoader('hide');
      let paramObj = {
        params : Object.assign({},this.searchParams['params']),
        responseType:'blob',
      }
      paramObj.params['isformatedResponse'] = true;
      paramObj.params['displayLoader'] = false;
      if(this.name=='procedure_level_aging_report'){
        paramObj.params['is_excel'] = '1';
      }
      this.isReportExported = false;
      this.toasterService.info('Your report is being downloaded');
      this.settingService.exportToExcelReport(url_,paramObj).subscribe(res=>{
        this.isReportExported = true;
        if(res['response']){
            this.toasterService.error(res['response']['msg']);
            return;
        }
        this.toasterService.success('Report Successfully Downloaded');
        this.shareData.downloadFile(res,this.name);
      },err=>{
        this.toasterService.error(err.message);
      });
    }
    else
    {
      this.toasterService.error("No report is selected.");
    }
  }
  

/***************************************** 
 Popups implementation for Advace Search
*****************************************/
// searchPopupsForm Formgroup created above
setTemplateRefs(){

  this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
    this.searchOptions,
    this.resolver,
    this.containerRef)
    .subscribe(res=>{
      // this.searchOptions = 
      // console.log('res --',res);
    });
}

/**************************************************/

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(this.pusherService && this.pusherService.channel){
      this.pusherService.channel.unbind('pms_billing_event');
    }
    if(this.servicingProviderStatusSubscription){
      this.servicingProviderStatusSubscription.unsubscribe();
    }
  }

  
  
  pdfLoaded(){
    this.load_count++;
    if(this.load_count>1){
      setTimeout(() => {
        this.shareData.showHideLoader('hide');
      }, 1000);
      // this.load_count=0;
    }
  }
  openPatientPopup(pid){
    this.popupSettings.patient = pid;
    this.popupSettings.modal = this.modalService.open(this.demographicsPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.modal.result.then(popupRes=>{
    });
  }
  patientAdded(event){
    this.popupSettings.modal.close('patient_added');
  }
  openChargePopup(chargeId)
  {
    this.popupSettings.ChargeId = chargeId;
    this.popupSettings.modalAdd = this.modalService.open(this.chargePopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    this.popupSettings.modal = this.popupSettings.modalAdd;
  }
  openPatientPaymentsPopup(chargeId)
  {
    this.popupSettings.ChargeId = chargeId;
    this.popupSettings.modalAdd = this.modalService.open(this.patientPaymentsPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size: 'lg' });
    this.popupSettings.modal = this.popupSettings.modalAdd;
  }

  
  /**************************************************
    Servicing Provider STATUS SUBSCRIPTION
  **************************************************/
    servicingProviderStatusSubscription : Subscription;
    isServicingProviderEnabled : boolean = false;
    subscribeServicingProviderStatus(){
      this.servicingProviderStatusSubscription = this.shareData.isServicingProviderEnabled$.subscribe(status=>{
        //debugger
        this.isServicingProviderEnabled = status;
        let servicing_provider_ctrl = this.searchOptions.fields.filter(x=>x.name=="servicing_provider_id");
        if(this.isServicingProviderEnabled == false){
          if(servicing_provider_ctrl && servicing_provider_ctrl.length>0){
            this.searchOptions.fields.splice(
              this.searchOptions.fields.indexOf(servicing_provider_ctrl[0], 0)
            ,1);
          }
        }
      });
    }
    /**************************************************/
    getReportFilters(){
      let reportFilters = {url : '' , fields : []};
      if(this.name=='patient_aging_report'){
        reportFilters = this.billingReportsService.getPatientReportFilters();
       }else if(this.name=='plan_aging_report'){
         reportFilters = this.billingReportsService.getPlanReportFilters();
       }else if(this.name=='daily_charges_report'){
         reportFilters = this.billingReportsService.getDailyChargesReportFilters();
       }else if(this.name=='insurance_payments_report'){
         reportFilters = this.billingReportsService.getDailyPaymentsReportFilters();
       }else if(this.name=='cpt_analysis_report'){
         reportFilters = this.billingReportsService.getCPTAnalysisReportFilters();
       }else if(this.name=='copay_report'){
         reportFilters = this.billingReportsService.getCopayReportFilters();
       }else if(this.name=='revenue_by_provider_report'){
         reportFilters = this.billingReportsService.getRevenueByProviderReportFilters();
       }else if(this.name=='check_summary_report'){
         reportFilters = this.billingReportsService.getChequeSummaryReportFilters();
       }else if(this.name=='claim_level_aging_report'){
         reportFilters = this.billingReportsService.getClaimLevelAgingReportFilters();
       }else if(this.name=='procedure_level_aging_report'){
        reportFilters = this.billingReportsService.getProcedureLevelAgingReportFilters();
       }else if(this.name=='charges_verification_report'){
         reportFilters = this.billingReportsService.getChargesVerificationReportFilters();
       }else if(this.name=='ar_analysis_report'){
         reportFilters = this.billingReportsService.getARAnalysisReportFilters();
       }else if(this.name=='patient_payments_report'){
         reportFilters = this.billingReportsService.getPatientPaymentsReportFilters();
       }else if(this.name=='practice_summary_report'){
         reportFilters = this.billingReportsService.getPracticeSummaryReportFilters();
       }else if(this.name=='patient_adjustments_report'){
         reportFilters = this.billingReportsService.getPatientAdjustmentsReportFilters();
       }else if(this.name=='demographics_report'){
         reportFilters = this.billingReportsService.getPatientDemographicsReportFilters();
       }else if(this.name=='revenue_by_financial_class_report'){
         reportFilters = this.billingReportsService.getRevenueByFinancialClassReportFilters();
       }else if(this.name=='aging_by_cpt_codes_report'){
         reportFilters = this.billingReportsService.getAgingByCPTCodesReportFilters();
       }else if(this.name=='transaction_report'){
         reportFilters = this.billingReportsService.getTransactionReportFilters();
       }else if(this.name=='net_collection_by_financial_class_report'){
         reportFilters = this.billingReportsService.getNetCollectionByFinancialClassReportFilters();
       }else if(this.name=='charges_count_by_financial_class_report'){
         reportFilters = this.billingReportsService.getChargesCountByFinancialClassReportFilters();
       }else if(this.name=='aging_by_financial_class_report'){
         reportFilters = this.billingReportsService.getAgingByFinancialClassReportFilters();
       }else if(this.name=='daily_collection_report'){
        reportFilters = this.billingReportsService.getDailyCollectionReportFilters();
      }else if(this.name=='consolidated_billing_report'){
        reportFilters = this.billingReportsService.getConsolidatedBillingReportFilters();
        if(this.practice_id == '102' || this.practice_id == '117' || this.practice_id == '111'){
          reportFilters['fields'].push({
            type:'combo',
            name:'dates',
            label:'Entry Date',
            fields:{
              from_date:{name:'entry_date_from',value : this.getCurrentMonthStart(), validators : {
                required : true
              },label:'Entry Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
              to_date:{name:'entry_date_to',value : this.shareData.getCurrentMonthEnd(),validators : {
                required : true
              },label:'Entry Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
            },
            durationValidationInMonths : 6, 
            is_Group_Required:true
          })
        }
      }else if(this.name=='user_activity_report'){
        reportFilters = this.billingReportsService.getUserActivityReportFilters();
      }else if(this.name=='dos_aging_report'){
        reportFilters = this.billingReportsService.getDOSAgingReportFilters();
      }else if(this.name=='ccm_consolidated_report'){
        reportFilters = this.billingReportsService.getCCMConsolidatedReportFilters();
      }else if(this.name=='claim_summary_report'){
        reportFilters = this.billingReportsService.getClaimSummaryReportFilters();
      }else if(this.name=='fpar_financial_report'){
        reportFilters = this.billingReportsService.getFPARFinancialReportFilters();
      }else if(this.name=='total_adjustment_report'){
        reportFilters = this.billingReportsService.getTotalAdjustmentReportFilters();
      }else if(this.name=='patient_active_admission_report'){
        reportFilters = this.billingReportsService.getPatientActiveAdmissionReportFilters();
      }
       return reportFilters;
    }
    openDefaultFilterPopup(popupRef){
      this.defaultReportFilters = Object.assign({},this.getReportFilters());
      this.defaultFilterPopupRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    }
    defaultFiltersApplied(data){
      this.defaultOptions = Object.assign({},data);
      if(this.defaultFilterPopupRef){
        this.defaultFilterPopupRef.close();
      }
    }
    getCurrentMonthStart(){
      return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
    }

    
}
