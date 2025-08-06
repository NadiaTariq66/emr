import { Component, ComponentFactoryResolver, EventEmitter, Input, OnDestroy, OnInit, Output, ViewContainerRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { AdvanceSearchTemplateService, api_params, CommonSearchService, SettingService, ShareDataService } from 'src/app/shared';
import { BillingReportsService } from 'src/app/shared/services/billing-reports-service/billing-reports.service';

@Component({
  selector: 'app-report-filters',
  templateUrl: './report-filters.component.html',
  styleUrls: ['./report-filters.component.css'],
  providers:[BillingReportsService]
})
export class ReportFiltersComponent implements OnInit,OnDestroy {

  constructor(
    private shareData : ShareDataService,
    private calenderService : NgbCalendar,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private billingReportsService : BillingReportsService,
    private toasterService : ToastrService,
    private settingService : SettingService,
    private fb : FormBuilder,
    private router : Router,
    private searchService : CommonSearchService
    ) { }

  ngOnInit() {
    if(this.view == 'popup'){
      let reportFound = false;
      let parentIdx = -1;
      let childIdx = -1;
     for(let i=0;i<this.reportList.length;i++){
      for(let j=0;j<this.reportList[i]['children'].length;j++){
        if(this.reportList[i]['children'][j]['report_name'] == this.report_name){
          reportFound = true;
          parentIdx = i;
          childIdx = j;
          break;
        }
      }
      if(reportFound){
        break;
      }
     }
     let newArr = [{
        name : this.reportList[parentIdx]['name'],
        children : [this.reportList[parentIdx]['children'][childIdx]]
      }];
     this.reportList = newArr;
    }
    this.setReportFilters();
    this.getReporFilterUsers();
    
  }
  ngOnDestroy(): void {
      if(this.templateSubscription){
        this.templateSubscription.unsubscribe();
      }
  }
  filterForm = this.fb.group({
    is_other_user_filter : [false,[]],
    other_user_id : [null,[]],
  });
  
  get form(){
    return this.filterForm.controls;
  }
  @Input('view') view = 'template';
  @Input('report_name') report_name = '';
  @Output('reportFiltersAdded') reportFiltersAdded = new EventEmitter<any>();
  reportList : any = [
    { name : 'patient_reports',children : [
        {report_name:'patient_aging_report'},
        {report_name:'patient_payments_report'},
        {report_name:'copay_report'},
        {report_name:'demographics_report'},
        {report_name:'patient_adjustments_report'},
        {report_name:'transaction_report'},
        {report_name:'daily_collection_report'},
      ]
    },
    { name : 'ar_reports',label:'AR Reports',children : [
        {report_name:'plan_aging_report'},
        {report_name:'ar_analysis_report',label:'AR Analysis Report'},
        {report_name:'cpt_analysis_report',label:'CPT Analysis Report'},
        {report_name:'claim_level_aging_report'},
        {report_name:'aging_by_cpt_codes_report',label:'Aging by CPT Report'},
      ] 
    },
    { name : 'charges_reports',children : [
        {report_name:'daily_charges_report'},
        {report_name:'charges_verification_report'},
        {report_name:'practice_summary_report'},
      ] 
    },
    { name : 'insurance_reports',children : [
      {report_name:'check_summary_report'},
      {report_name:'insurance_payments_report'},
      {report_name:'revenue_by_provider_report'},
      ] 
    },
    { name : 'financial_class_reports',children : [
      {report_name:'revenue_by_financial_class_report'},
      {report_name:'aging_by_financial_class_report'},
      {report_name:'net_collection_by_financial_class_report'},
      {report_name:'charges_count_by_financial_class_report'},
      ] 
    }
  ]
  templateSubscription;
  searchForm:any = {
  };
  reportFilterForm = {};
  activeParentSections = [];
  activeReports = [];
  filterUserList = [];
  logged_user_id = localStorage.getItem('user_id');
  current_practice_id = localStorage.getItem('current_practice_id');
  configID : string = '';
  lookupsURLS = {};
  setTemplateRefs(searchForm){
    this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
      searchForm,
      this.resolver,
      this.containerRef)
      .subscribe(res=>{
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }
  setReportFilters(){
    this.lookupsURLS = {};
    let temp_report_filters = {}
    for(let i=0;i<this.reportList.length;i++){
      for(let j=0;j<this.reportList[i]['children'].length;j++){

        let reportName = this.reportList[i]['children'][j]['report_name'];
        let reportFilters = {fields : []};
        if(!this.searchForm[reportName]){
          this.searchForm[reportName] = {};
        }
        if(!temp_report_filters[reportName]){
          temp_report_filters[reportName] = {}
        }
        if(reportName == 'patient_aging_report'){
          reportFilters = this.billingReportsService.getPatientReportFilters();
        }else if(reportName == 'patient_payments_report'){
          reportFilters = this.billingReportsService.getPatientPaymentsReportFilters();
        }else if(reportName == 'copay_report'){
          reportFilters = this.billingReportsService.getCopayReportFilters();
        }else if(reportName == 'demographics_report'){
          reportFilters = this.billingReportsService.getPatientDemographicsReportFilters();
        }else if(reportName == 'patient_adjustments_report'){
          reportFilters = this.billingReportsService.getPatientAdjustmentsReportFilters();
        }else if(reportName == 'transaction_report'){
          reportFilters = this.billingReportsService.getTransactionReportFilters();
        }else if(reportName == 'plan_aging_report'){
          reportFilters = this.billingReportsService.getPlanReportFilters();
        }else if(reportName == 'ar_analysis_report'){
          reportFilters = this.billingReportsService.getARAnalysisReportFilters();
        }else if(reportName == 'cpt_analysis_report'){
          reportFilters = this.billingReportsService.getCPTAnalysisReportFilters();
        }else if(reportName == 'claim_level_aging_report'){
          reportFilters = this.billingReportsService.getClaimLevelAgingReportFilters();
        }else if(reportName == 'aging_by_cpt_codes_report'){
          reportFilters = this.billingReportsService.getAgingByCPTCodesReportFilters();
        }else if(reportName == 'aging_by_financial_class_report'){
          reportFilters = this.billingReportsService.getAgingByFinancialClassReportFilters();
        }else if(reportName == 'daily_charges_report'){
          reportFilters = this.billingReportsService.getDailyChargesReportFilters();
        }else if(reportName == 'charges_verification_report'){
          reportFilters = this.billingReportsService.getChargesVerificationReportFilters();
        }else if(reportName == 'practice_summary_report'){
          reportFilters = this.billingReportsService.getPracticeSummaryReportFilters();
        }else if(reportName == 'charges_count_by_financial_class_report'){
          reportFilters = this.billingReportsService.getChargesCountByFinancialClassReportFilters();
        }else if(reportName == 'check_summary_report'){
          reportFilters = this.billingReportsService.getChequeSummaryReportFilters();
        }else if(reportName == 'insurance_payments_report'){
          reportFilters = this.billingReportsService.getDailyPaymentsReportFilters();
        }else if(reportName == 'revenue_by_provider_report'){
          reportFilters = this.billingReportsService.getRevenueByProviderReportFilters();
        }else if(reportName == 'revenue_by_financial_class_report'){
          reportFilters = this.billingReportsService.getRevenueByFinancialClassReportFilters();
        }else if(reportName == 'net_collection_by_financial_class_report'){
          reportFilters = this.billingReportsService.getNetCollectionByFinancialClassReportFilters();
        }else if(reportName == 'daily_collection_report'){
          reportFilters = this.billingReportsService.getDailyCollectionReportFilters();
        }
        let idObj = {
          name : 'id',
          type : 'hidden',
          value : ''
        } 
        reportFilters.fields.push(idObj);


        for(let k=0;k<reportFilters.fields.length;k++){
          let e = reportFilters.fields[k];
          let params:any = {};
          let url = api_params[reportFilters.fields[k]['lookupUrl']];
          let paramList = [];
          if((e.type == 'lookup' || e.type == 'multiselect') && e.lookupType != 'typeahead' && url){
            if(e.params){
              params = e.params;
              let paramString = "";
              Object.keys(e.params).forEach((key,val)=>{
                paramList.push(key + '=' + e.params[key])
              });
              if(paramList.length>0){
                url = url + "?" + paramList.join('&')
              }
            }
            // this.lookupList[e.name] = [];
            
            // let data = {
            //   params: params,
            //   url:e.lookupUrl
            // }
            if(!this.lookupsURLS[url]){
              this.lookupsURLS[url] = [];
              this.lookupsURLS[url].push({url : url,field : e, reportName : reportName,fieldIdx : k});
            }else{
              this.lookupsURLS[url].push({url : url,field : e, reportName : reportName,fieldIdx : k});
            }
            if(!reportFilters.fields[k]['api']){
              reportFilters.fields[k]['api'] = {}
            }
            reportFilters.fields[k]['api']['isManualLookup'] = true;
          }
        }
        temp_report_filters[reportName]['fields'] =  reportFilters.fields;
        temp_report_filters[reportName]['selectedOptions'] = reportFilters.fields;
      }
    }
    // console.log('Lookup URLS:',this.lookupsURLS);
    let observableList : Array<any> = [];
    let mapper = [];
    let apiIdx = 0;
    for(let url in this.lookupsURLS){
      let data = {
        params: this.lookupsURLS[url][0].field.params,
        url:this.lookupsURLS[url][0].field.lookupUrl
      }
      observableList.push(this.searchService.getLookupList(data));
      for(let u in this.lookupsURLS[url]){
        mapper.push({reportName : this.lookupsURLS[url][u]['reportName'],fieldIdx : this.lookupsURLS[url][u]['fieldIdx'],apiIdx : apiIdx})
      }
      apiIdx++;
    }
    if(observableList && observableList.length>0){
      this.shareData.showHideLoader('show');
      forkJoin(observableList).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        for(let i=0;i<mapper.length;i++){
          temp_report_filters[mapper[i]['reportName']]['fields'][mapper[i]['fieldIdx']]['api']['isManualLookupData'] = res[mapper[i]['apiIdx']]['response'];
        }
        for(let r in temp_report_filters){
          let newObj = {
            fields : temp_report_filters[r].fields,
            selectedOptions : temp_report_filters[r].fields
          }
          this.searchForm[r] = Object.assign({},newObj); 
          this.setTemplateRefs(this.searchForm[r]);
        }
        if(this.view == 'popup'){
          this.getDefaultReportFilters(this.logged_user_id,true);
          this.isExpand(true);
        }else{
          this.getDefaultReportFilters(this.logged_user_id);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.error.message?err.error.message : err.message);
      });
    }else{
      for(let r in temp_report_filters){
        let newObj = {
          fields : temp_report_filters[r].fields,
          selectedOptions : temp_report_filters[r].fields
        }
        this.searchForm[r] = Object.assign({},newObj); 
        this.setTemplateRefs(this.searchForm[r]);
      }
      if(this.view == 'popup'){
        this.getDefaultReportFilters(this.logged_user_id,true);
        this.isExpand(true);
      }else{
        this.getDefaultReportFilters(this.logged_user_id);
      }
    }
    
  }
  advanceSearchFormValue(formData){
    if(formData && formData['report_name']){
      this.reportFilterForm[formData['report_name']] = formData;
    }
  }
  onSaveClick(){
    this.activeReports = [];
    this.activeParentSections = [];
    console.log(this.reportFilterForm);
    let isValid = true;
    for(let report in this.reportFilterForm){
      if(!this.reportFilterForm[report]['isFormValid']){
        isValid = false;
        for(let i=0;i<this.reportList.length;i++){
          for(let j=0;j<this.reportList[i]['children'].length;j++){
            if(this.reportList[i]['children'][j]['report_name'] == report){
              this.activeReports.push(report);
              if(this.activeParentSections.indexOf(this.reportList[i]['name']) == -1){
                this.activeParentSections.push(this.reportList[i]['name']);
              }
              break;
            }
          }
          
        }
      }
    }
    console.log(this.form)
    if(isValid && this.filterForm.status == 'VALID'){
      let reportArr = [];
      for(let report in this.reportFilterForm){
        let obj = {};
        obj['id'] = this.reportFilterForm[report]['id']? this.reportFilterForm[report]['id'] : '';
        obj['report_name'] = report;
        obj['report_json'] = this.reportFilterForm[report];

        reportArr.push(obj);
      }
      let saveData = {
        report_data : reportArr,
        user_id : this.logged_user_id,
        is_default_user_filter : this.form.is_other_user_filter.value,
        default_user_id : this.form.other_user_id.value? this.form.other_user_id.value : '',
        id : this.configID
      }
      if(this.view == 'popup'){
        //In case of popup we want only to save user's own report filters
        //and we don't want to update user's configs update_config is used for this purpose.
        saveData['update_config'] = false;
        saveData['is_default_user_filter'] = false;
      }
      if(saveData['is_default_user_filter']){
        saveData['report_data'] = [];
      }
      this.shareData.showHideLoader('show');
      this.settingService.saveDefaultReportFilters(saveData).subscribe(res=>{
        let response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code == 0){
          this.toasterService.success('Default report filters saved successfully');
          if(this.view == 'template'){
            this.getDefaultReportFilters(this.logged_user_id);
          }else{
            this.reportFiltersAdded.emit(true);
          }
          
        }else{
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.toasterService.error(err.error.message? err.error.message : err.message);
      });
    }
  }
  isExpand(state){
    this.activeParentSections = [];
    this.activeReports = [];
    if(state){
      for(let i=0;i<this.reportList.length;i++){
        this.activeParentSections.push(this.reportList[i]['name']);
        for(let j=0;j<this.reportList[i]['children'].length;j++){
          this.activeReports.push(this.reportList[i]['children'][j]['report_name']);
        }
      }
    }
  }
  getReporFilterUsers(){
    this.filterUserList = [];
    this.shareData.showHideLoader('show');
    this.settingService.getReportFilterUserList({}).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.filterUserList = response.data;
        let count = 0;
        while(count < this.filterUserList.length){
          if(this.filterUserList[count]['user_id'] == this.logged_user_id){
            this.filterUserList.splice(count,1);
            count = 0;
          }else{
            count++;
          }
        }
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.error.message? err.error.message : err.message);
    });
  }
  getDefaultReportFilters(userID,isOtherUserFilter = false){
    this.shareData.showHideLoader('show');
    let paramsObj = {
      params : {
        user_id : userID
      }
    }
    if(isOtherUserFilter){
      paramsObj.params['is_default'] = false;
    }
    this.settingService.getDefaultReportFilters(paramsObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        console.log('Default Report Filters:',response);
        for(let k=0;k<response.data.length;k++){
          let report_name = response.data[k]['report_name'];
          let obj = response.data[k]['report_json']? JSON.parse(response.data[k]['report_json']) : null;
          if(!isOtherUserFilter){
            obj['id'] = response.data[k]['id'];
            this.configID = response.data[k]['config_id'];
            if(k == 0){
              this.form.is_other_user_filter.setValue(response.data[k]['is_default_user_filter']);
              
              let default_user_id = response.data[k]['default_user_id'];
              default_user_id = default_user_id == '0'? null : default_user_id;
              this.form.other_user_id.setValue(default_user_id);
            }
          }
          if(this.searchForm[report_name] && this.searchForm[report_name].selectedOptions){
            for(let i=0;i<this.searchForm[report_name].selectedOptions.length;i++){
              if(this.searchForm[report_name].selectedOptions[i].type =='combo' || this.searchForm[report_name].selectedOptions[i].type == 'multicheckbox'){
                if(this.searchForm[report_name].selectedOptions[i].fields){
                  for(let index in this.searchForm[report_name].selectedOptions[i].fields){
                    var field= this.searchForm[report_name].selectedOptions[i].fields[index];
                    if(obj[field.name]||obj[field.name]==""||obj[field.name]==null){
                      if(field.type=='datepicker'){
                        this.searchForm[report_name].selectedOptions[i].fields[index].lastSelectedValue = this.shareData.convertDate(obj[field.name],true);
                        this.searchForm[report_name].selectedOptions[i].fields[index].defaultSearch = true;
                      }else{
                        this.searchForm[report_name].selectedOptions[i].fields[index].lastSelectedValue = obj[field.name];
                        this.searchForm[report_name].selectedOptions[i].fields[index].defaultSearch = true;
                      }
                      
                    }
                  }
                }else{
                  this.searchForm[report_name].selectedOptions[i].lastSelectedValue = obj[this.searchForm[report_name].selectedOptions[i].name];
                  this.searchForm[report_name].selectedOptions[i].defaultSearch = true;
                }
        
              }else if(obj[this.searchForm[report_name].selectedOptions[i].name]||obj[this.searchForm[report_name].selectedOptions[i].name]==""||obj[this.searchForm[report_name].selectedOptions[i].name]==null){
                //To retain Last selected value after user
                //come back to list after add/update record
                // debugger
                if(this.searchForm[report_name].selectedOptions[i].type=='template'){
                  let defaultControlValues = [];
                  if(this.searchForm[report_name].selectedOptions[i].templateContolList){
                    for(let j=0;j<this.searchForm[report_name].selectedOptions[i].templateContolList.length;j++){
                      if(obj[this.searchForm[report_name].selectedOptions[i].templateContolList[j]]||obj[this.searchForm[report_name].selectedOptions[i].templateContolList[j]]==""||obj[this.searchForm[report_name].selectedOptions[i].templateContolList[j]]==null){
                        defaultControlValues[this.searchForm[report_name].selectedOptions[i].templateContolList[j]] = obj[this.searchForm[report_name].selectedOptions[i].templateContolList[j]];
                      }
                    }
                  }
                  this.searchForm[report_name].selectedOptions[i]['defaultTemplateValues'] = defaultControlValues;
                  this.searchForm[report_name].selectedOptions[i].defaultSearch = true;
        
                }else{
                  this.searchForm[report_name].selectedOptions[i].lastSelectedValue = obj[this.searchForm[report_name].selectedOptions[i].name];
                  this.searchForm[report_name].selectedOptions[i].defaultSearch = true;
                }
                
              }
        
            }
            let newObj = {
              fields : this.searchForm[report_name]['fields'],
              selectedOptions : this.searchForm[report_name]['selectedOptions']
            }
            this.searchForm[report_name] = Object.assign({},newObj); 
          }
        }
      }else{
        this.toasterService.error(response.message);
      }
      this.otherUserIDValidation();
    },err=>{
      this.toasterService.error(err.error.message? err.error.message : err.message);
    });
  }
  onChangeOtherUser(userID){
    if(userID){
      this.getDefaultReportFilters(userID,true);
    }else{
      this.getDefaultReportFilters(this.logged_user_id);
    }
  }
  onChangeOtherUserFilter(){
    this.otherUserIDValidation();  
    let isOtherUserFilter = this.form.is_other_user_filter.value;
    if(!isOtherUserFilter){
      this.form.other_user_id.reset();
      this.getDefaultReportFilters(this.logged_user_id,true);
    }
  }
  otherUserIDValidation(){
    let isOtherUserFilter = this.form.is_other_user_filter.value;
    if(isOtherUserFilter){
      this.form.other_user_id.enable();
      this.form.other_user_id.setValidators([Validators.required]);
      this.form.other_user_id.setErrors({required:true});
    }else{
      this.form.other_user_id.clearValidators();
      this.form.other_user_id.disable();
    }
    this.form.other_user_id.updateValueAndValidity();
  }
  collapseAccordianFlag : boolean = false;
  beforeAccordianChange(evt){
    if(!this.collapseAccordianFlag){
      evt.preventDefault();
      return;
    }
    this.collapseAccordianFlag = false;
  }
  collapseAccordian(accRef,accID,evt){
    console.log("Collapse Accordian");
    this.collapseAccordianFlag = true;
    evt.stopPropagation();
    accRef.toggle(accID);
  }
}
