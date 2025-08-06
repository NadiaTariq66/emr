import { Component, ComponentFactoryResolver, OnDestroy, OnInit, ViewContainerRef } from '@angular/core';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AdvanceSearchTemplateService, SettingService, ShareDataService, api_params } from 'src/app/shared';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-generate-claim-summary-report',
  templateUrl: './generate-claim-summary-report.component.html',
  styleUrls: ['./generate-claim-summary-report.component.css']
})
export class GenerateClaimSummaryReportComponent implements OnInit,OnDestroy {
  defaultSearch = true;
  selectAllOptions : boolean = true;
  searchForm:any;
  templateSubscription;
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
  token = localStorage.getItem('access_token');
  tzOffset = String(new Date().getTimezoneOffset());
  practice_id = localStorage.getItem('current_practice_id');
  actor_id = localStorage.getItem('user_id');
  searchParams: any = {};
  IsFirstLoad=true;
  additionalButtons = [{
      key: 'export-to-excel',
      label: 'Export to Excel'
  }];
  defaultOptions : any = {};

  searchOptions:any = {
    clearForm:0,
    url:api_params.GET_CLAIM_SUMMARY_EXCEL_REPORT,
    fields: [
      { 
        label:'Patient',
        name:'pid',
        value:'',
        type:'template',
        template_name:'patientSearch',
        any_date_required:false,
      },
      { 
        label:'Provider',
        name:'rendering_provider',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
          provider_type:'rendering',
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
        label:'Plan',
        name:'payer',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'INSURANCE_LOOKUP_URL',
        any_date_required:false,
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
        label:'Location',
        name:'location',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'LOCATION_LISTING_URL',
        any_date_required:false,
        params:{
          response : 'detailed',
          all : true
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
      type:'combo',
      name:'dates',
      label:'Submitted Date',
      fields:{
        from_date:{name:'submitted_date_from',value : this.getCurrentMonthStart(), validators : {
          required : true
        },label:'Submitted Date From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'submitted_date_to',value : this.shareData.getCurrentMonthEnd(),validators : {
          required : true
        },label:'Submitted Date To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
      type:'combo',
      name:'dates',
      label:'DOS(s)',
      fields:{
        from_date:{name:'dos_from',label:'DOS From', type:'datepicker',defaultSelectedOnFocusOut : false},
        to_date:{name:'dos_to',label:'DOS To', type:'datepicker',disabled : true,defaultSelectedOnFocusOut : false}
      },
      is_Group_Required:true
    },
    {
        type:'lookup',
        name:'claim_status',
        label:'Claim Status',
        options: [],
        lookupUrl:'GET_UTILITIES_CLAIM_STATUS_URL',
        api : {
          multiple : true,
        }
    },
    {
      type:'lookup',
      name:'response_claim_status',
      label:'CLM Response Status',
      options: [],
      lookupUrl:'GET_ERA_CLAIM_RESPONSE_STATUS_URL'
    },
    { 
        label:'Submitted By',
        name:'submitted_by',
        value:'',
        type:'lookup',
        options: [],
        lookupUrl:'GET_PROVIDERS_LISTING_URL',
        any_date_required:false,
        params:{
         
        },
        api : {
          multiple : true,
          closeOnSelect : false,
          displayMoreTag : true,
          chooseAll : true,
          clearSearchOnAdd : true,
          sortByAdd : true,
          include_items : [
            {name:'Dr. Ethizo System',id:'7089',option_id:'7089'},
          ]
        }
        
      },
    ]
};
  constructor(
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private settingService : SettingService,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private calenderService : NgbCalendar,
  ) { }

  ngOnInit() {
    this.setTemplateRefs();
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
      if(responseObj['additionalButtonKey'] && responseObj['additionalButtonKey'] == 'export-to-excel') {
        this.exportReport();
      }
     }
   }
   this.IsFirstLoad=false;
 }

 addNames(responseObj){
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
    if(this.searchParams && this.searchParams['params']){
      if(is_svc){
        this.searchParams['params']['file_type']='csv';
      }
      else{
        delete this.searchParams['params']['file_type'];
      }

      var url_ = api_params.GET_CLAIM_SUMMARY_EXCEL_REPORT;

        if(url_){
          this.shareData.showHideLoader('hide');
          let paramObj = {
            params : Object.assign({},this.searchParams['params']),
            responseType:'blob',
          }
          paramObj.params['isformatedResponse'] = true;
          paramObj.params['displayLoader'] = false;
          
          this.toasterService.info('Your report is being downloaded');
          this.settingService.exportToExcelReport(url_,paramObj).subscribe(res=>{
            if(res['response']){
                this.toasterService.error(res['response']['msg']);
                return;
            }
            this.toasterService.success('Report Successfully Downloaded');
            this.shareData.downloadFile(res,'claim_summary_report');
          },err=>{
            this.toasterService.error(err.message);
          });
        }
        else
        {
          this.toasterService.error("No report is selected.");
        }
    }
  
  }
  getCurrentMonthStart(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
  }

}
