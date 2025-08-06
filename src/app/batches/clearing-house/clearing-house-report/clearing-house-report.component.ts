import { Component, OnInit } from '@angular/core';
import { api_params, ShareDataService, BatchesService } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-clearing-house-report',
  templateUrl: './clearing-house-report.component.html',
  styleUrls: ['./clearing-house-report.component.css']
})
export class ClearingHouseReportComponent implements OnInit {

  defaultSearch = false;
  defaultOptions : any = {report_string : null};
  searchField = '';
  searchForm:any;
  searchType : string = 'all';
  reportsList = [];
  popupSettings: any = {};
  report_id : 0;
  report_type : '';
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

  searchOptions:any = {
    clearForm:0,
    url:api_params.SEARCH_EDI_REPORTS,
    fields: [
      { 
        label:'File Name',
        name:'report_file_name',
        value:'',
        type:'text',
      },
      {
        type:'lookup',
        name:'clearing_house_id',
        label:'Clearing House',
        options: [],
        lookupUrl:'GET_CLEARING_HOUSE_LOOKUP_URL'
      },
      {
        label: 'Report Type',
        name: 'report_type',
        value: '',
        type: 'select',
        options: [
          { label: 'All', value: null },
          { label: 'Batch Report', value: '001' },
          { label: 'Claim Report', value: '002' },
          { label: 'Claims Status Report', value: 'XS' },
          { label: 'Claim Status Reject Report', value: 'XJ' },
          { label: '999 Human Readable Report', value: 'XC' },
          { label: 'Claims Status Human Readable Report', value: 'XP' },
          { label: 'Claims Acknowledgment Report', value: 'CA' },
          { label: 'Claims Acknowledgment Report', value: 'UA' },
          { label: 'System Reject Report', value: 'RJ' },
          { label: 'Receipt Report', value: 'report' },
          { label: 'Payer Claim Rejections Report', value: 'SE' },
          { label: 'Payer Claim Data Report', value: 'SR' },
          { label: 'Payer Batch Totals Report', value: 'SB' },
          { label: 'Notification Report - Claim Level', value: 'CN' },
          { label: 'Notification Report', value: 'FX' },
          { label: 'Exclusion Claims Report', value: 'UE' },
          { label: 'Exclusion Claims Report', value: 'EC' },
          { label: 'CMS UB-04 Payer Claim Form', value: 'F9' },
          { label: 'CMS 1500 (08/05) Paper Claim', value: 'F8' },
          { label: 'CMS 1500 (02/12) Paper Claim Form', value: 'F7' },
          { label: 'Payer Report Data File', value: 'SF' },
          { label: 'Payer Batch Totals Data File', value: 'SD' },
          { label: 'Claims Summary Data File', value: 'UF' },
          { label: 'Claims Summary Data File', value: 'CF' },
          { label: 'File Acknowledgment Report', value: '00' },
          { label: '999 Acknowledgment Report', value: 'XB' },
          { label: 'Claims Status Payer Report', value: 'FA' },
          { label: 'Provider Remittance Data Report/check number/claim with zero dollar paid', value: 'RE' },
          { label: 'Provider Remittance Data Report', value: 'RR' },
          { label: 'Remittance Daily Summary 5010 HIPAA-Compliant Format', value: 'RS' },
          { label: 'Remittance Report', value: 'ZZ' },

          
        ]
      },
      {
        type:'combo',
        name:'dates',
        label:'Created Date(s)',
        fields:{
          from_date:{name:'created_from',label:'Created From', type:'datepicker'},
          to_date:{name:'created_to',label:'Created To', type:'datepicker',disabled : true}
        }
      },
      { 
        label:'Search from Report',
        name:'report_string',
        value:'',
        type:'text',
        api: {
          maxlength : 500
        }
      },
  ],is_multiple_dates:true};
  
  constructor(
    private modalService : NgbModal,
    private shareData : ShareDataService,
    private batchService : BatchesService,
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {

    this.searchEDIReport();

  }


  searchEDIReport(currPage = 1,searchKeyword = false){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed'
      }
    }

    if(searchKeyword==true){
      paramObj.params['keyword'] = this.searchField;
    }


    this.shareData.showHideLoader('show');
    this.batchService.getEDIReports(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.reportsList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['total'];
        if(response.data){
          this.reportsList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }

  searchReport(){
    
    this.searchType = 'keyword';
    this.searchEDIReport(1,true);
  }

  checkKeywordSearch(event){
    if(this.searchField=="" && event.key!="Enter"){
        this.searchEDIReport(1,true);
    }
  }

  clearKeywordSearch(){
    this.searchField="";
    this.searchEDIReport(1,true);
  }

  getFormObject(formData){
    this.searchForm = formData;
  }

  getAdvancedSearchResults(res){

    if(res){
      if(res.searchOptions){
        this.searchOptions = Object.assign({}, res.searchOptions);
          this.searchEDIReport(1,true);
      }else if(res.code == 0){
        if(this.searchType != 'advanced'){
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }
        this.pagination.collectionSize = res['meta']['total'];
        this.reportsList = res.data ? res.data : [];
        this.pagination.page = res['meta']['page'];
      }else if(res.code == -1){
        this.reportsList = [];
        this.toasterService.error(res.msg);
      }
    }    
  }

  loadBatchReportListing(pageNo){
    if(this.searchType=='all'){
        this.searchEDIReport(pageNo);
    }else if(this.searchType=='keyword'){
        this.searchEDIReport(pageNo,true);
    }else if(this.searchType=='advanced'){
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({},this.advancedSearchParams);
    }
  }

  viewReport(report_id,popupRef){

    var paramObj = {
      params : {
        id: report_id,
      }
    }
    this.shareData.showHideLoader('show');
    this.batchService.getEDIReports(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.popupSettings.EDIString = "";
        if(response.data && response.data[0]){

          if(response.data[0].EdiReport.report_string){
            this.popupSettings.EDIString = response.data[0].EdiReport.report_string;
            this.popupSettings.Title = 'View Batch Report';
            this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,windowClass: 'md-modal-window' , size:'lg'});
    
          }
          else{
            this.toasterService.error("EDI file not found.");
          }
          
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  viewDeail(report_id,report_type,popupRef)
  {
    this.report_id = report_id;
    this.report_type = report_type;
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false , size:'lg'});
  
  }

}
