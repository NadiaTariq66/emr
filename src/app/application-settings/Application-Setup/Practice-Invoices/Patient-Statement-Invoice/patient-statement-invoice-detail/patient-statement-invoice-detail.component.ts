import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { api_params, ShareDataService, AdvanceSearchTemplateService, SettingService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-patient-statement-invoice-detail',
  templateUrl: './patient-statement-invoice-detail.component.html',
  styleUrls: ['./patient-statement-invoice-detail.component.css']
})
export class PatientStatementInvoiceDetailComponent implements OnInit,OnDestroy {

  //#region " Private Properties "

  patientStatementInvoiceDetailList=[];
  templateSubscription;
  searchType : string = 'all';
  patientStatementDetailSearchField: string='';
  searchForm:any;
  popupSettings:any = {
    view:'popup'
  };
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
    // page:this.pagination.page,
    // limit:this.pagination.limit,
    response :'detailed'
  };
  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_PATIENT_STATEMENT_INVOICE_DETAIL_LISTING_URL,
    fields: [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
      },
      {
        type:'combo',
        name:'dates',
        label:'Statement Date(s)',
        fields:{
          from_date:{name:'statement_date_from',label:'Statement Date From', type:'datepicker'},
          to_date:{name:'statement_date_to',label:'Statement Date To', type:'datepicker',disabled : true}
        }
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
  ]};

  defaultOptions : any = {};
  defaultSearch = false;
  selectedIndex = -1
  collapsible : Array<any> = [false];
  modeParamSubscription;
  statementInvoiceID = '';
  statementInvoiceObj:any = {};
  //#endregion " Private Properties "

  //#region " Constructor and Component Hooks "

  constructor(
    private router : Router,
    private shareData : ShareDataService,
    private settingService : SettingService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private toasterService : ToastrService,
    private route : ActivatedRoute,
  ) { }

  ngOnInit() {
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.statementInvoiceID = p.get('id'); 
    });
    if(this.statementInvoiceID && this.statementInvoiceID !=null && this.statementInvoiceID!=''){
      this.advancedSearchParams['invoice_id'] = this.statementInvoiceID;
      this.getStatementInvoiceData(this.statementInvoiceID);
    }
    this.searchStatementInvoiceDetailListing();
    this.setTemplateRefs();
  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
  }

  //#endregion " Constructor and Component Hooks "

  //#region " Private Methods "

  searchStatementInvoiceDetailListing(currPage = 1,searchKeyword = false){
    //this.pagination.page = currPage;
    var paramObj = {
      params : {
        // page : this.pagination.page,
        // start : '0',
        // limit : this.pagination.limit,
        response : 'detailed',
        invoice_id: this.statementInvoiceID
      }
    }
    if(searchKeyword && this.patientStatementDetailSearchField)
      paramObj.params['keyword'] = this.patientStatementDetailSearchField;
   
    this.shareData.showHideLoader('show');
    this.settingService.getPatientStatementInvoiceDetailListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.patientStatementInvoiceDetailList = [];
      if(response.code==0){
        //this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.patientStatementInvoiceDetailList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  //#endregion " Private Methods "

  //#region " Helper Methods "


  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){
    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchStatementInvoiceDetailListing();
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          // this.pagination.page = 1
          // this.pagination.currentPage = 1

        }
        //this.pagination.collectionSize = res['meta']['total']
        this.patientStatementInvoiceDetailList = res.data;
        //this.pagination.page = res['meta']['page'];
      }else if(res.code == -1){
        this.patientStatementInvoiceDetailList = [];
        this.toasterService.error(res.msg);
      }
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

  //#endregion " Helper Methods "

  //#region " Pagination Methods "

  resetPagination(){
    this.pagination.page = 1;
    this.pagination.currentPage = 1;
  }

  loadPatientStatementInvoiceDetailListing(pageNo){
    if(this.searchType=='all'){
      this.searchStatementInvoiceDetailListing(pageNo);
    }else if(this.searchType=='keyword'){
      this.searchStatementInvoiceDetailListing(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  //#endregion " Pagination Methods "

  //#region " KeyWords Search Methods "

  checkKeywordSearch(event){
    if(this.patientStatementDetailSearchField=="" && event.key!="Enter"){
      this.searchStatementInvoiceDetailListing(1,true);
    }
  }
  
  clearKeywordSearch(){
    this.patientStatementDetailSearchField="";
    this.searchStatementInvoiceDetailListing(1,true);
  }

  searchKeywordPatientStatementInvoiceDetail(reset:boolean = false){
    if(reset || this.searchType != 'keyword'){
      this.searchType = 'keyword';
      this.resetPagination();
    }
    this.searchStatementInvoiceDetailListing(1,true);
  }

  statementInvoicesDetailClose()
  {
    this.router.navigate(['/setting/application-setup/practice-invoices/statement-invoices']);
  }
  getStatementInvoiceData(id){
    var paramObj = {
      params : {
        invoice_id : id
      }
    }
   
    this.settingService.getPatientStatementInvoiceListing(paramObj).subscribe(res=>{
    var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.statementInvoiceObj = response.data[0];
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.toasterService.error(err.message);
    });
   
  }
}
