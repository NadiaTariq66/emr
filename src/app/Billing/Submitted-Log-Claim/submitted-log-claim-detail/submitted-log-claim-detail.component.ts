import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, ViewChild, TemplateRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BatchesService, ShareDataService, api_params, AdvanceSearchTemplateService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { pagination_setting } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ShareAPIService } from 'src/app/shared/services/share-data/share-api.service';

@Component({
  selector: 'app-submitted-log-claim-detail',
  templateUrl: './submitted-log-claim-detail.component.html',
  styleUrls: ['./submitted-log-claim-detail.component.css']
})
export class SubmittedLogClaimDetailComponent implements OnInit {
 
  modeParamSubscription;
  batchID;
  batchSearchField;
  templateSubscription;
  dataTemplate = {
    total_claim_amount:'',
    batch_control_no:'',
    created_by_name:'',
    created:'',
    no_of_claims:'',
    claim_amount:'',
    total_amount:'',
    submit_type:'',
    BillingClaim : [],
  }
  batchDetailData = this.dataTemplate;
  searchType : string = 'all'
  searchForm:any;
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
  eobParameters: any = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: '',
    is_denied : '',
    // era_status: this.eraSettings.era_status,
    // is_denied : this.eraSettings.is_denied,
  };
  advancedSearchParams:any = {
    page:this.pagination.page,
    limit:this.pagination.limit,
    response :'detailed'
  };
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_BATCH_LIST,
    fields: [
    { 
      label:'Patient',
      name:'pid',
      value:'',
      type:'template',
      template_name:'patientSearch'
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker'},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true}
      }
    },
    { 
      label:'Rendering Provider',
      name:'rendering_provider_id',
      value:'',
      type:'template',
      template_name:'providerTemplate',
      provider_type:'rendering'
    },
    { 
      label:'Plan',
      name:'plan_id',
      value:'',
      type:'template',
      template_name:'planSearch'
    },
    {
      type:'lookup',
      name:'response_claim_status',
      label:'CLM Response Status',
      options: [],
      lookupUrl:'GET_ERA_CLAIM_RESPONSE_STATUS_URL'
    },
    { label:'Claim Number',name:'claim_no',value:'',type:'text' },
    { label:'Claim Amount',name:'claim_amount',value:'',type:'text' },

  ]};
  popupSettings:any = {};
  opened_from=null;
  is_PaperClaim = false;
  hcfa_errors_list = [];
  hcfa_pdf_url = '';
  is_preview = 1;
  PopUpTitle = "HCFA 1500";
  current_appointment_type_id = '';
  @ViewChild('hcfaStatusAlertPopup') hcfaStatusAlertPopup : TemplateRef<any>;
  @ViewChild('hcfaPopup') hcfaPopup : TemplateRef<any>;
  constructor(
    private toasterService : ToastrService,
    private batchService : BatchesService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private modalService : NgbModal,
    private shareAPI : ShareAPIService,
  ) { }

  ngOnInit() {

    this.modeParamSubscription = this.route.queryParamMap.pipe().subscribe(p=>{ 
      this.batchID = p.get('id');
      this.opened_from = p.get('from') ? p.get('from') : null;
      this.searchOptions.url=this.searchOptions.url + "?id="+ this.batchID ;
      this.getbatchList();
      this.setTemplateRefs();
    });

  }

  getbatchList(currPage = 1,searchKeyword = false)
  {
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        id : this.batchID,
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed'
      }
    }
    if(this.opened_from=="ccm-Claim-files"){
      paramObj.params['is_ccm_tab'] = '1';
    }
    if( searchKeyword == true && this.batchSearchField){
      paramObj.params['keyword'] = this.batchSearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.batchSearchField)) : '';
    }

    this.shareData.showHideLoader('show');
      this.batchService.getBatchList(paramObj).subscribe(res=>{
        var response = res['response'];
        this.done(response);
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  }
  done(response)
  {
    if(response.code==0){
      if(response.data){
        this.fillBatchObject(response.data);
      }
      this.shareData.showHideLoader('hide');
    }else{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(response.msg);
    }
  }

  fillBatchObject(data)
  {
    if(data && data.length > 0)
      this.batchDetailData = data[0];
    else
      this.batchDetailData = this.dataTemplate;

    this.formatErrors();
  }

  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.getbatchList(1,true);
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1

        }
        this.pagination.collectionSize = res['meta']['count'];
        if(res.data.length > 0 )
        this.batchDetailData.BillingClaim = res.data[0].BillingClaim;
        else
           this.batchDetailData.BillingClaim = [];

        this.formatErrors();
        this.pagination.page = res['meta']['page'];
      }else if(res.code == -1){
        this.batchDetailData = this.dataTemplate;
        this.toasterService.error(res.msg);
      }
    }    
  }

  formatErrors(){

    if(this.batchDetailData['BillingClaim']){

      this.batchDetailData['BillingClaim'].forEach(element => {
      
        let scrub_errors = element.invalid_element_errors ? JSON.parse(element.invalid_element_errors): null;
        if(scrub_errors){
          
          element.invalid_element_errors = [];
          Object.keys(scrub_errors).forEach((val,key) => {
            if(val!='errors')
            {
              var res = this.getResponse(scrub_errors[val]);
              if(res && res.length>0){
                res.forEach(item => {
                  element.invalid_element_errors.push(item);
                });
              }
              
            }
          });
  
        }
        else{
          element.invalid_element_errors = [];
        }
  
      });

    }

  }

  getResponse(obj,array=[]){
  
    if(typeof  obj === 'string')
       array.push({field:'', message:obj, validation:'',id:'',component:'',component_fields:''});
    else if(Array.isArray(obj))
    {
      obj.forEach(item => {
        this.getResponse(item,array);
      });
    }else {
      Object.keys(obj).forEach((val,key) => {
        
        if(val!="components" && val!="is_invalid")
        {
          var message = obj[val] ? this.getvalue(obj[val],'message') : ''
          if(message)
             array.push({ error_message:message });
        }
        
      });
  }

  return array;

  }

  getvalue(obj,key)
  {
    
    var res="";
    if(obj['isRequired'])
      res = obj['isRequired'][key];
    else if(obj['minlength'])
      res = obj['minlength'][key];
    else if(obj['maxlength'])
      res = obj['maxlength'][key];
    else if(obj['checkValidity'])
      res = obj['checkValidity'][key];
    else if(obj['checkRadio'])
      res = obj['checkRadio'][key];
    else if(obj['min'])
      res = obj['min'][key];
    else if(obj['max'])
      res = obj['max'][key];
    else
      res = obj  //Those errors whose popup will not be opened.
    return res;
  }

  submittedLogDetialClose()
  {
    if(this.opened_from == 'professional-claim-files'){
      this.router.navigate(['/billing/electronic-claims/professional/claim-files']);
    }else if(this.opened_from == 'dental-claim-files'){
      this.router.navigate(['/billing/electronic-claims/dental/claim-files']);
    }
    else if(this.opened_from == 'institutional-claim-files'){
      this.router.navigate(['/billing/electronic-claims/institutional/claim-files']);
    }else if(this.opened_from == 'ccm-Claim-files'){
      this.router.navigate(['/billing/electronic-claims/ccm-claims/claim-files']);
    }
    else if(this.opened_from == 'paper-submission-log'){
      var data = this.shareData.getLocalData('list-setting');
      let listSetting = data?data : {};
      listSetting['id'] = this.batchID
      this.router.navigate(['/billing/paper-submission-log']);
    }
    else{
      var data = this.shareData.getLocalData('list-setting');
      let listSetting = data?data : {};
      listSetting['id'] = this.batchID
      this.router.navigate(['/billing/claim-submission-log']);
    }
  }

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

  getFormObject(formData){
    this.searchForm = formData;
  }

  searchkeywordBatch(){
    this.searchType= "keyword";
    this.getbatchList(1,true);
  }
  checkKeywordSearch(event){
    if(this.batchSearchField=="" && event.key!="Enter"){
      this.getbatchList(1,true);
    }
  }
  clearKeywordSearch(){
    this.batchSearchField="";
    this.getbatchList(1,true);
  }
  viewFile(submittedLogClaim,popupRef){
    if(submittedLogClaim.edi_837_string){
      this.popupSettings.EDIString = submittedLogClaim.edi_837_string;
      this.popupSettings.Title = 'View EDI File';
      this.popupSettings.modal =  this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
    }
    else{
      this.toasterService.info('No EDI file found.');
    }
    
  }

  generateHCFA(claim,is_preview = 1){

    this.is_preview = is_preview;
    this.PopUpTitle = claim.appointment_type_id == '4' ? 'UB04' : this.PopUpTitle;
    this.current_appointment_type_id = claim.appointment_type_id;
    this.shareAPI.getHCFA(null,claim.id,is_preview,claim.appointment_type_id).then(res=>{
      this.hcfa_response(res);
    }).catch(err=>{
      this.toasterService.error(err.message);
    });
  
  }
  
  hcfa_response(res){
  
    if(!res.is_error){
     this.hcfa_errors_list = res.hcfa_errors_list;
     this.hcfa_pdf_url = res.pdf_url;
     if(this.hcfa_errors_list.length > 0 && !res.pdf_url){
       this.modalService.open(this.hcfaStatusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
     }
     else if(res.pdf_url){
       this.modalService.open(this.hcfaPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size:'lg',windowClass: 'md-modal-window' });
     }
    }
  }

  editCharge(batchID,charge_id,appointment_type_id)
  {
    let obj = {
      screenName : 'submitted-batch-detail',
      screenID : batchID,
      parentScreenName: this.opened_from
    }
    //this.setListSettings(id);submitted-batch-detail   app-submitted-log-claim-detail
    this.shareData.setLocalData('charge-open-from',obj);
    if(appointment_type_id == '2')
       this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id,isDental : true  , batchId : batchID} });
    else if(appointment_type_id == '4')
       this.router.navigate(['/billing/edit-institutional-charge'], { queryParams: { id: charge_id  , batchId : batchID} });
    else
       this.router.navigate(['/billing/edit-charge'], { queryParams: { id: charge_id  , batchId : batchID} });
  }

  viewEOBDetail(popupRef, era_claim_id) {
        if(era_claim_id && era_claim_id.length>0){
        this.eobParameters.era_claim_ids = era_claim_id.join(",");
        if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0)
          this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
        else
          this.toasterService.info("No EOB attached with this Claim");
        }else{
          this.toasterService.info("No EOB attached with this Claim");
        }
      }

}

