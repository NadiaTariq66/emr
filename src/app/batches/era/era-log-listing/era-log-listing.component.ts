import { Component, OnInit, ViewContainerRef, ComponentFactoryResolver, Input } from '@angular/core';
import { pagination_setting } from 'src/environments/environment';
import { api_params, AdvanceSearchTemplateService, ShareDataService } from 'src/app/shared';
import { BillingService } from 'src/app/Billing/billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbCalendar, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-era-log-listing',
  templateUrl: './era-log-listing.component.html',
  styleUrls: ['./era-log-listing.component.css']
})
export class EraLogListingComponent implements OnInit {


   //#region " Properties "
   isCollapsed : Array<any> = [false];
   templateSubscription;
   isSelectAll: boolean = false;
   selectedClaimsList = [];
   modalRef: NgbModalRef;
   btnQuickLinksStatus: boolean = false;
   pagination: any = {
    page: 1,
    limit: pagination_setting.limit30,
    maxSize: pagination_setting.maxSize,
    rotate: pagination_setting.rotate,
    ellipses: pagination_setting.ellipses,
    boundaryLinks: pagination_setting.boundaryLinks,
    currentPage: 1,
    collectionSize: 0
  }

  eobParameters: any = {
    era_claim_ids: '',
    era_status: '2',
    trace_no:'',
    screen:'era_log'
  };

  ClaimParamObj = {
    params: {
      page: this.pagination.page,
      start: '0',
      limit: this.pagination.limit,
      response: 'detailed',
      cache: false,
    }
  }

  advancedSearchParams: any = {
    page: 1,
    start: '0',
    limit: this.pagination.limit,
    response: 'detailed',
  };
  searchType: string = 'all'
  defaultOptions: any = {
    era_file_status : '1',
    submit_mode: 'P',
    era_from : this.getCurrentMonthStart(),
    era_to : this.shareData.getCurrentMonthEnd(),
  };
   getCurrentMonthStart(){
    return this.shareData.convertDate(this.calenderService.getPrev(this.calenderService.getToday(),'m',0));
  }

  selectMessage = "Please select a record first."; 
  SearchField = '';
  defaultSearch = false;
  ERAList = [];
  popupSettings: any = {};
  setting: any = {};
  searchForm: any;
  searchOptions: any = {
    clearForm: 0,
    url: api_params.GET_ERA_LOG_URL,
    fields: [
      {
        label: 'Patient Name',
        name: 'patient_name',
        value: '',
        type: 'text',
      },
      {
        label: 'File Name',
        name: 'era_file_name',
        value: '',
        type: 'text',
      },
      {
        label: 'Check Number',
        name: 'trace_no',
        value: '',
        type: 'text',
      },
      {
        type: 'combo',
        name: 'dates',
        label: 'ERA Date(s)',
        fields: {
          from_date: { name: 'era_from', label: 'ERA From', type: 'datepicker' },
          to_date: { name: 'era_to', label: 'ERA To', type: 'datepicker', disabled: true }
        }
      },
      {
        type: 'combo',
        name: 'dates',
        label: 'Check Date(s)',
        fields: {
          from_date: { name: 'check_from', label: 'Check From', type: 'datepicker' },
          to_date: { name: 'check_to', label: 'Check To', type: 'datepicker', disabled: true }
        }
      },
      {
        label: 'Payment Method',
        name: 'payment_method_code',
        value: '',
        type: 'select',
        options: [
          { label: 'All', value: null },
          { label: 'Automated Clearing House (ACH) ', value: 'ACH' },
          { label: 'Financial Institution Option', value: 'BOP' },
          { label: 'Check', value: 'CHK' },
          { label: 'Federal Reserve Funds/Wire Transfer - Nonrepetitive', value: 'FWT' },
          { label: 'Non-Payment Data', value: 'NON' },
        ]
      },
      {
        type: 'lookup',
        name: 'status_code',
        label: 'Status',
        options: [],
        lookupUrl: 'GET_UTILITIES_ERA_CLAIM_STATUS_URL'
      },
      {
        type: 'lookup',
        name: 'era_file_status',
        label: 'File Status',
        options: [],
        lookupUrl: 'GET_UTILITIES_ERA_FILE_STATUS_URL',
        params : {
          cache : true
        }
      },
      {
        type: 'lookup',
        name: 'era_status',
        label: 'ERA Status',
        options: [],
        lookupUrl: 'GET_UTILITIES_ERA_STATUS_URL'
      },
      {
        label: 'Check Amount',
        name: 'check_amount',
        value: '',
        type: 'text',
      },
      {
        label: 'Payer Name',
        name: 'payer_name',
        value: '',
        type: 'text',
      },
      {
        label: 'Payee Name',
        name: 'payee_name',
        value: '',
        type: 'text',
      },
      {
        label: 'Payee ID',
        name: 'payee_id',
        value: '',
        type: 'text',
      },
      {
        label: 'Payer Claim Control Number',
        name: 'payer_claim_control_no',
        value: '',
        type: 'text',
      },
      {
        label: 'Submit Mode',
        name: 'submit_mode',
        value: '',
        type: 'select',
        options: [
          { label: 'All', value: 'A' },
          { label: 'Production', value: 'P' },
          { label: 'Testing', value: 'T' },
        ]
      },

    ], is_multiple_dates: true
  };
  
  //#endregion " Properties "

  

  //#region " Constructor and Component Hooks "

  constructor(
    private billingService: BillingService,
    private toasterService: ToastrService,
    private modalService: NgbModal,
    private shareData: ShareDataService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private calenderService : NgbCalendar
  ) { }

  ngOnInit() {
    // Default Search will be init from defaultSearch = true option use above 
    // this.searchERA();
    this.defaultSearch = true;
    this.setTemplateRefs();

  }

  ngOnDestroy(){
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
  }

  //#endregion " Constructor and Component Hooks "


  //#region " Helper Methods "

  searchERA(currPage = 1, searchKeyword = false) {
    this.pagination.page = currPage;
    var paramObj = {
      params: {
        page: this.pagination.page,
        start: '0',
        limit: this.pagination.limit,
        response: 'detailed',
      }
    }

    if (searchKeyword == true || this.SearchField) {
      paramObj.params['keyword'] = this.SearchField ? this.shareData.convertDate(this.shareData.parseIfDate(this.SearchField)) : '';
    }


    this.shareData.showHideLoader('show');
    this.billingService.searchERALog(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      this.ERAList = [];
      if (response.code == 0) {
        this.pagination.collectionSize = response['meta']['total'];
        if (response.data) {
          this.ERAList = response.data;
          this.formateObject();
        }
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  formateObject()
  {
      this.ERAList.forEach(element => {

        try {
              element.errors = [];
              try{
                element.error_description = element.error_description && element.error_description != "null" ? JSON.parse(element.error_description) : [];
              }
              catch(e)
              {
                element.errors.push({ field_name:'Exception', error_message : element.error_description });
                return;
              }
              
              if(element.error_description && Object.prototype.toString.call( element.error_description ) === '[object Array]' )
              {
                element.error_description.forEach(error => {
                  element.errors.push(error);
                    // element["errors"] = element["errors"] ? element["errors"] : "";
                    // element["errors"] += error["field_name"] + ": " + error["error_message"] + " \n";
                });
              }
              else if(Object.prototype.toString.call( element.error_description ) === '[object Object]')
              {
                  Object.keys(element.error_description).forEach(key => {

                      element.errors.push({ field_name:key , error_message: element.error_description[key][0] });
                      // element["errors"] = element["errors"] ? element["errors"] : "";
                      // element["errors"] += key + ": " + element.error_description[key][0] + " \n";
                  });
              }
        }
        catch(e)
        {
          console.log(e.message);
        }

        // if claimList does not have any error then we have to show the List error as well
        element['isErrorExist']=element.claimlist.every(elem => {
          return (elem.era_status_code != '1' && elem.era_status_code != '2' );
        })
        element.claimlist.forEach(item => {
        try {
                item.era_errors = item.era_errors && item.era_errors != "null" ? JSON.parse(item.era_errors) : [];
                // if(item.era_errors && Object.prototype.toString.call( item.era_errors ) === '[object Array]')
                // {
                //   item.era_errors.forEach(error => {
                //     item["errors"] = item["errors"] ? item["errors"] : "";
                //     if (error["status"] == 'false')
                //         item["errors"] += error["field_name"] + ": " + error["error_message"] + " \n";
                //   });
                // }
            }
            catch(e)
            {
              console.log(e.message);
            }
        });
     }); 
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

  setTemplateRefs() {

    this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
      this.searchOptions,
      this.resolver,
      this.containerRef)
      .subscribe(res => {
        // this.searchOptions = 
        // console.log('res --',res);
      });
  }

  viewEOBDetail(popupRef, era_file_id = "",trace_no = "") {

    this.eobParameters.era_claim_ids = '';
    this.eobParameters.trace_no = trace_no;
    if (era_file_id) {
      this.ERAList.filter(p => p.era_file_id == era_file_id).map(p => p.claimlist).forEach(element => {
        this.eobParameters.era_claim_ids += element.map(p => p.era_claim_id).join(',');
      });
    }
    else
      this.eobParameters.era_claim_ids = this.selectedClaimsList.map(p => p.era_claim_id).join(',');

    if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0)
      this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    else
      this.toasterService.info(this.selectMessage);
  }

  selectAll() {
    this.isSelectAll = !this.isSelectAll;
    this.btnQuickLinksStatus = this.isSelectAll;
    if (this.isSelectAll)
      this.setClaimsStatus(true);
    else
      this.setClaimsStatus(false);

    this.getSelectedClaims();
  }

  setClaimsStatus(selected) {
    return this.ERAList.forEach(x => {
      x.claimlist.forEach(element => {
        element.selected = selected;
      });
    });
  }

  getSelectedClaims() {
    // get selected Claims.
    this.selectedClaimsList = this.getClaimsByStatus(true);
  }

  getClaimsByStatus(selected) {
    var result = [];
    this.ERAList.forEach(x => {
      x.claimlist.forEach(element => {
        if (element.selected == selected) {
          element.era_file_id = x.era_file_id;
          result.push(element);
        }
      });
    });

    return result;
  }

  selectClaim(Claim, $event) {

    Claim.selected = !Claim.selected;

    if (this.getClaimsCount() == this.getClaimsByStatus(true).length)
      this.isSelectAll = true;
    else
      this.isSelectAll = false;

    if (this.getClaimsByStatus(true).length > 0) {

      this.btnQuickLinksStatus = true;
    }
    else {
      this.btnQuickLinksStatus = false;
    }

    this.getSelectedClaims();
  }
  
  getClaimsCount() {
    return this.ERAList
      .map(x => x.claimlist.length)
      .reduce((sum, current) => sum + current);
  }

  openFinancialSummary(popupRef, chargeId) {

    this.popupSettings['chargeId'] = chargeId;
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });

  }

  popupDone(event){
    if(event.status)
       this.searchERA();

    if(event.action == 'close')
       this.modalRef.close();
  }

  openLinkInsurances(popupRef, claim) {

    this.setting['claim'] = claim;
    this.setting['whichPopup'] = 'LinkSingleClaimInsurances';
    this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
    this.modalRef.result.then(() => {

    });

  }

  openCharge(popupRef, chargeId) {
    this.popupSettings['chargeId'] = chargeId;
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  }

  updateErrorStatus(event) {

  }
  
  //#endregion " Helper Methods "

  //#region " Pagination and KeyWord Search Methods "

  searchKeyword(reset: boolean = false) {
    if (reset || this.searchType != 'keyword') {
      this.searchType = 'keyword';
      // this.resetPagination();
    }

     this.searchERA(1,true);
  }

  getAdvancedSearchResults(res) {
    if (res) {
      if (res.searchOptions) {
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchERA();
      } else if (res.code == 0) {
        if (this.searchType != 'advanced') {
          this.searchType = 'advanced';
          this.pagination.page = 1
          this.pagination.currentPage = 1
        }
        this.pagination.collectionSize = res['meta']['total'];
        this.ERAList = res.data;
        this.formateObject();
        this.pagination.page = res['meta']['page'];
      }
    }
  }

  checkKeywordSearch(event) {
    if (this.SearchField == "" && event.key != "Enter") {
      this.searchKeyword();
    }
  }
  clearKeywordSearch() {
    this.SearchField = "";
    this.searchKeyword();
  }

  loadERAListing(pageNo) {
    if (this.searchType == 'all') {
      this.ClaimParamObj.params.cache = false;
      this.searchERA(pageNo);
    } else if (this.searchType == 'keyword') {
      //this.searchKeyword(pageNo);
      this.searchKeyword();

    } else if (this.searchType == 'advanced') {
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({}, this.advancedSearchParams);
    }
  }

  getFormObject(formData) {
    this.searchForm = formData;
  }

  //#endregion " Pagination and KeyWord Search Methods "


}
