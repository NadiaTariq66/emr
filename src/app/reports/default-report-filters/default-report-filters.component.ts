import { Component, Input, OnInit, Output, EventEmitter, OnDestroy, ComponentFactoryResolver, ViewContainerRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AdvanceSearchTemplateService, SettingService, ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-default-report-filters',
  templateUrl: './default-report-filters.component.html',
  styleUrls: ['./default-report-filters.component.css']
})
export class DefaultReportFiltersComponent implements OnInit,OnDestroy {

  constructor(
    private shareData : ShareDataService,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private resolver: ComponentFactoryResolver,
    private containerRef: ViewContainerRef,
    private advanceTemplateService: AdvanceSearchTemplateService,
    private modelService : NgbModal
    ) { }

  ngOnInit() {
    this.searchForm = {
      fields : this.report_filters,
      selectedOptions : this.report_filters
    }
    this.getReporFilterUsers();
    this.setTemplateRefs();
  }
  ngOnDestroy(): void {
    if(this.templateSubscription){
      this.templateSubscription.unsubscribe();
    }
  }
  @Input('report_filters') report_filters = [];
  @Input('report_name') report_name = "";
  @Output('filtersApplied') filtersApplied = new EventEmitter<any>();
  searchForm = {};
  formData = {};
  filterUserList = [];
  logged_user_id = localStorage.getItem('user_id');
  templateSubscription : Subscription;
  otherUserID = null;
  advanceSearchFormValue(data){
    this.formData = data;
  }
  applyFilters(){
    this.filtersApplied.emit(this.formData);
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
  getDefaultReportFilters(userID,is_default = false){
    this.shareData.showHideLoader('show');
    let paramsObj = {
      params : {
        user_id : userID,
        report_name : this.report_name
      }
    }
    if(is_default){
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
          if(report_name == this.report_name){
            for(let i=0;i<this.searchForm["selectedOptions"].length;i++){
              if(this.searchForm["selectedOptions"][i].type=='combo' || this.searchForm["selectedOptions"][i].type=='multicheckbox'){
                if(this.searchForm["selectedOptions"][i].fields){
                  for(let index in this.searchForm["selectedOptions"][i].fields){
                    var field= this.searchForm["selectedOptions"][i].fields[index];
                    if(obj[field.name]||obj[field.name]==""||obj[field.name]==null){
                      if(field.type=='datepicker'){
                        this.searchForm["selectedOptions"][i].fields[index].lastSelectedValue = this.shareData.convertDate(obj[field.name],true);
                        this.searchForm["selectedOptions"][i].fields[index].defaultSearch = true;
                      }else{
                        this.searchForm["selectedOptions"][i].fields[index].lastSelectedValue = obj[field.name];
                        this.searchForm["selectedOptions"][i].fields[index].defaultSearch = true;
                      }
                      
                    }
                  }
                }else{
                  this.searchForm["selectedOptions"][i].lastSelectedValue = obj[this.searchForm["selectedOptions"][i].name];
                  this.searchForm["selectedOptions"][i].defaultSearch = true;
                }
        
              }else if(obj[this.searchForm["selectedOptions"][i].name]||obj[this.searchForm["selectedOptions"][i].name]==""||obj[this.searchForm["selectedOptions"][i].name]==null){
                //To retain Last selected value after user
                //come back to list after add/update record
                // debugger
                if(this.searchForm["selectedOptions"][i].type=='template'){
                  let defaultControlValues = [];
                  if(this.searchForm["selectedOptions"][i].templateContolList){
                    for(let j=0;j<this.searchForm["selectedOptions"][i].templateContolList.length;j++){
                      if(obj[this.searchForm["selectedOptions"][i].templateContolList[j]]||obj[this.searchForm["selectedOptions"][i].templateContolList[j]]==""||obj[this.searchForm["selectedOptions"][i].templateContolList[j]]==null){
                        defaultControlValues[this.searchForm["selectedOptions"][i].templateContolList[j]] = obj[this.searchForm["selectedOptions"][i].templateContolList[j]];
                      }
                    }
                  }
                  this.searchForm["selectedOptions"][i]['defaultTemplateValues'] = defaultControlValues;
                  this.searchForm["selectedOptions"][i].defaultSearch = true;
        
                }else{
                  this.searchForm["selectedOptions"][i].lastSelectedValue = obj[this.searchForm["selectedOptions"][i].name];
                  this.searchForm["selectedOptions"][i].defaultSearch = true;
                }
                
              }
        
            }
            let newObj = {
              fields : this.searchForm['fields'],
              selectedOptions : this.searchForm['selectedOptions']
            }
            this.searchForm = Object.assign({},newObj); 
          }
        }
      }else{
        this.toasterService.error(response.message);
      }
    },err=>{
      this.toasterService.error(err.error.message? err.error.message : err.message);
    });
  }
  applyDefaults(){
    this.otherUserID = null;
    this.getDefaultReportFilters(this.logged_user_id);
  }
  /***************************************** 
 Popups implementation for Advace Search
*****************************************/
// searchPopupsForm Formgroup created above
setTemplateRefs(){

  this.templateSubscription = this.advanceTemplateService.getSearchOptionsTemplates(
    this.searchForm,
    this.resolver,
    this.containerRef)
    .subscribe(res=>{
      // this.searchOptions = 
      // console.log('res --',res);
    });
}

/**************************************************/
filterPopupRef;
  openReportFiltersPopup(popupRef){
    this.filterPopupRef = this.modelService.open(popupRef,{ ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
  }
  reportFiltersAdded(){
    if(this.filterPopupRef){
      this.filterPopupRef.close();
    }
  }
}
