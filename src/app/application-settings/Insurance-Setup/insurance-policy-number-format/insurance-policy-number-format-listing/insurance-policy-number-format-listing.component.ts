import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-insurance-policy-number-format-listing',
  templateUrl: './insurance-policy-number-format-listing.component.html',
  styleUrls: ['./insurance-policy-number-format-listing.component.css']
})
export class InsurancePolicyNumberFormatListingComponent implements OnInit, OnDestroy {

  pagination: any = {
    page: 1,
    limit: pagination_setting.limit,
    maxSize: pagination_setting.maxSize,
    rotate: pagination_setting.rotate,
    ellipses: pagination_setting.ellipses,
    boundaryLinks: pagination_setting.boundaryLinks,

    currentPage: 1,
    collectionSize: 0
  }
  advancedSearchParams: any = {
    page: this.pagination.page,
    limit: this.pagination.limit,
    detail: '1'
  };

  searchType: string = 'all'
  insurancePolicyIDFormatList = [];
  selectedIndex = -1;
  keywordPagination = false;
  insurancePolicyIDFormatSearchField = '';
  searchForm: any;
  searchOptions: any = {
    clearForm: 0,
    url: api_params.GET_INSURANCE_POLICY_ID_FORAMT_LISTING_URL,
    fields: [
      { label: 'Name', name: 'name', value: '', type: 'text' },
      { label: 'Format', name: 'format', value: '', type: 'text' },
      {
        type: 'select',
        name: 'is_active',
        label: 'Status',
        value: '',
        options: [
          { label: 'All', value: null },
          { label: 'Active', value: 1 },
          { label: 'Inactive', value: 0 }
        ]
      }
    ]
  };

  /*******************************************
        Sorting Implementation
   ******************************************/
  path: string[] = [];
  order: Array<any> = []; //Asc on first click
  sortTable(prop: string, currOrder) {
    this.order = [];
    if (currOrder) {
      this.order[prop] = currOrder;

    } else {
      this.order[prop] = -1;
    }
    this.path = prop.split('.')
    this.order[prop] = this.order[prop] * (-1); // change order
    return false; // do not reload
  }
  /*******************************************/
  listSetting: any = {};
  listSettingFlag: boolean = false;
  defaultOptions: any = {};
  defaultSearch = false;
  constructor(
    private settingService: SettingService,
    private toasterService: ToastrService,
    private router: Router,
    private modalService: NgbModal,
    private shareData: ShareDataService) { }

  ngOnInit() {
    this.initListSettings();
  }
  initListSettings() {
    this.listSetting = this.shareData.getLocalData('list-setting') ? this.shareData.getLocalData('list-setting') : {};
    this.selectedIndex = this.listSetting ? (this.listSetting.id ? this.listSetting.id : '') : ''
    var page = this.listSetting ? (this.listSetting.pagination ? this.listSetting.pagination.page : this.pagination.page) : this.pagination.page;
    var limit = this.listSetting ? (this.listSetting.pagination ? this.listSetting.pagination.limit : this.pagination.limit) : this.pagination.limit;
    if (this.listSetting && (this.listSetting['keyword'] || this.listSetting['keyword'] == "")) {
      this.insurancePolicyIDFormatSearchField = this.listSetting['keyword'];
      this.searchInsurancePolicyIDFormat(page, true);

    } else if (this.listSetting && this.listSetting['search-params']) {
      this.defaultOptions = Object.assign({}, this.listSetting['search-params']);
      this.advancedSearchParams.page = page;
      this.advancedSearchParams.limit = limit;
      this.defaultSearch = true;

    } else {
      this.searchInsurancePolicyIDFormat(page);
    }
    if (this.listSetting && this.listSetting['orderBy']) {
      var order = this.listSetting['orderBy'];
      this.sortTable(order.property, order.order);

    }
  }
  setListSettings() {
    this.listSettingFlag = true;
    if (this.searchType == 'keyword') {
      this.listSetting['keyword'] = this.insurancePolicyIDFormatSearchField;
    } else {
      delete this.listSetting['keyword'];
    }
    // console.log('pag:',this.advancedSearchParams);
    if (this.path.length > 0) {
      let orderBy = { order: (this.order[this.path[0]] * (-1)), property: this.path[0] }
      this.listSetting['orderBy'] = orderBy;

    }
    this.listSetting['pagination'] = this.pagination
    this.shareData.setLocalData('list-setting', this.listSetting);
  }
  ngOnDestroy() {
    if (!this.listSettingFlag) {
      this.shareData.clearLocalData('list-setting');
    }
  }
  searchInsurancePolicyIDFormat(currPage = 1, searchKeyword = false) {
    this.pagination.page = currPage;
    var paramObj = {
      params: {
        page: this.pagination.page,
        start: '0',
        limit: this.pagination.limit,
        detail: '1'
      }
    }

    if (searchKeyword == true) {
      paramObj.params['keyword'] = this.insurancePolicyIDFormatSearchField;
    }
    this.shareData.showHideLoader('show');
    this.settingService.getInsurancePolicyIDFormatListing(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if (response.code == 0) {
        this.pagination.collectionSize = response['meta']['count']
        if (response.data) {
          this.insurancePolicyIDFormatList = response.data;
        }
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  addInsurancePolicyIDFormat() {
    this.router.navigate(['setting/insurance-setup/add-insurance-policy-id-format']);
  }
  // CHANGE STATUS ACTIVE / DEACTIVE 
  changeInsurancePolicyIDFormatStatus(policyIDFormat) {
    if (policyIDFormat.insurance_companies && policyIDFormat.is_active == true) {
      this.toasterService.error('This insurance policy number format cannot be deactivated, because it is associated with an insurance profile.');
      return;
    }
    var paramObj = { params: {} }
    if (policyIDFormat.is_active == true) {
      paramObj.params['is_active'] = 0
    } else {
      paramObj.params['is_active'] = 1
    }
    paramObj.params['id'] = policyIDFormat.id
    this.shareData.showHideLoader('show');
    this.settingService.updateInsurancePolicyIDFormatStatus(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');

      if (response.code == 0) {
        this.toasterService.success(response.msg);
        this.searchInsurancePolicyIDFormat(this.pagination.currentPage);

      } else {
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
  }

  //  REMOVE ACTION 
  deleteInsurancePolicyIDFormat(policyIDFormat, popupRef) {
    if (policyIDFormat.insurance_companies) {
      this.toasterService.error('This insurance policy number format cannot be deleted, because it is associated with an insurance profile.');
      return;
    }
    var paramObj = { params: { id: policyIDFormat.id } };
    this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false }).result.then(res => {
      if (res == 'delete') {
        this.shareData.showHideLoader('show');

        this.settingService.removeInsurancePolicyIDFormat(paramObj).subscribe(res => {
          var response = res['response'];
          this.shareData.showHideLoader('hide');

          if (response.code == 0) {
            this.toasterService.success(response.msg);
            this.searchInsurancePolicyIDFormat(this.pagination.currentPage);
          } else {
            this.toasterService.error(response.msg);

          }
        }, err => {
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }
    });
  }

  // SEARCH BY KEYWORD //
  searchkeywordInsurancePolicyIDFormat(currPage = 1) {
    this.searchType = 'keyword';
    this.searchInsurancePolicyIDFormat(1, true);
  }

  checkKeywordSearch(event) {
    if (this.insurancePolicyIDFormatSearchField == "" && event.key != "Enter") {
      this.searchInsurancePolicyIDFormat(1, true);
    }
  }
  clearKeywordSearch() {
    this.insurancePolicyIDFormatSearchField = "";
    this.searchInsurancePolicyIDFormat(1, true);
  }
  getFormObject(formData) {
    this.searchForm = formData;
  }
  getAdvancedSearchResults(res) {
    this.listSetting['search-params'] = {};
    if (res) {
      if (res.searchOptions) {
        this.searchOptions = Object.assign({}, res.searchOptions);
        this.searchInsurancePolicyIDFormat();
      } else if (res.code == 0) {
        if (this.searchType != 'advanced') {
          this.searchType = 'advanced';
          this.pagination.page = 1;
          this.pagination.currentPage = 1;
        }

        this.pagination.collectionSize = res['meta']['count'];
        this.insurancePolicyIDFormatList = res.data;
        this.pagination.page = Number(res['meta']['page']);
        this.listSetting['search-params'] = res['search-params'] ? (res['search-params'].params ? res['search-params'].params : res['search-params']) : {}
      }
    }
  }
  loadInsurancePolicyIDFormatListing(pageNo) {
    //this.currentPage = pageNo;
    if (this.searchType == 'all') {
      this.searchInsurancePolicyIDFormat(pageNo);
    } else if (this.searchType == 'keyword') {
      this.searchInsurancePolicyIDFormat(pageNo, true);
    } else if (this.searchType == 'advanced') {
      this.advancedSearchParams.page = pageNo;
      this.advancedSearchParams = Object.assign({}, this.advancedSearchParams);
    }
  }
  editInsurancePolicyIDFormat(policyIDFormat) {
    if (policyIDFormat.insurance_companies) {
      this.toasterService.error('This insurance policy number format cannot be edited, because it is associated with an insurance profile.');
      return;
    }
    this.setListSettings();
    this.router.navigate(['/setting/insurance-setup/edit-insurance-policy-id-format'], { queryParams: { id: policyIDFormat.id } });
  }


  /************************
      EXPORT EXCEL
     **********************/
  btnQuickLinksStatus: boolean = false;
  advanceSearchFilters = {};
  getAdvanceSearchFormValue(val) {
    let formValue = Object.assign({}, val);
    delete formValue['page'];
    delete formValue['limit'];

    this.advanceSearchFilters = formValue;
    this.shareData.convertMultiselectedLookupIntoCSVAdvanceSearch(this.searchOptions['fields'], this.advanceSearchFilters);
    this.advanceSearchFilters = this.shareData.filterNullValuesOfAdvanceSearch((this.advanceSearchFilters));
  }

}
