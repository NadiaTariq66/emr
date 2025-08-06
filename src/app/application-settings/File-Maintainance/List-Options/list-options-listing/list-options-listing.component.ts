import { Component, OnDestroy, OnInit } from '@angular/core';
import { api_params, SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-list-options-listing',
  templateUrl: './list-options-listing.component.html',
  styleUrls: ['./list-options-listing.component.css']
})
export class ListOptionsListingComponent implements OnInit,OnDestroy {

  list_id = null;
  allListOptions = [];
  listOptionList = [];
  selectedIndex = -1;
  FilterSwitch: Array<boolean> = [];
  current_practice_id = "";

  constructor(    
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter) { }

  ngOnInit() {
    this.current_practice_id = localStorage.getItem('current_practice_id');
    this.getAllListOptionCategories();

    this.list_id = this.shareData.getLocalData('list_id');
    if(this.list_id){
      this.getOptionsByListID(this.list_id);
    }
  }
  ngOnDestroy(): void {
    this.shareData.clearLocalData('list_id');
  }
  addListOption(){
    if(this.list_id){
      this.router.navigate(['setting/file-maintainance/add-list-option'],{ queryParams: { id: this.list_id } });
    }
  }

  // CHANGE STATUS ACTIVE / DEACTIVE 
  changeListOptionStatus(listOption,event,index){
  
    if(event.checked && listOption.effective_end_date){
      listOption.effective_end_date = this.shareData.convertDate(listOption.effective_end_date);
      let today = this.shareData.convertDate(this.getToday());
      if(formatDate(listOption.effective_end_date,'yyyy-MM-dd','en_US') < formatDate(today,'yyyy-MM-dd','en_US')){
        this.toasterService.error('The effective end date must be equal to today or later.');
        listOption.effective_end_date = this.dateParser.parse(listOption.effective_end_date);
        this.FilterSwitch[index] = false;
        event.checked = false;
        return;
      }else{
        listOption.effective_end_date = this.dateParser.parse(listOption.effective_end_date);
      }
    }
    
    var paramObj = {params : {}}
    if(event.checked){
      paramObj.params['active'] = 1;
    }else{
      paramObj.params['active'] = 0;
    }
    paramObj.params['id'] = listOption.id
    this.shareData.showHideLoader('show');
    this.settingService.updateListOptionStatus(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.resetCache(listOption.list_id);
        this.getOptionsByListID(listOption.list_id);
      }else{
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');

    });
  }
  
  ignoredOptionsList = ['copay_types','country']
  getAllListOptionCategories(){
    this.shareData.showHideLoader('show');
    this.settingService.getAllListOptionCategories().subscribe(res=>{
      this.shareData.showHideLoader('hide');
    if(res['response']['code']==0){
      this.allListOptions = res['response']['data'];
      this.allListOptions = this.allListOptions.filter(obj => this.ignoredOptionsList.indexOf(obj.list_id) < 0);
    }
    },err=>{
      this.shareData.showHideLoader('hide');
    });
  }
  onListOptionCategoriesChange(list_id) {
    this.list_id = list_id;
    this.getOptionsByListID(list_id);
  }
  getOptionsByListID(list_id){
    this.FilterSwitch = [];
    var paramObj = {
      params : {
        list_id : list_id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getOptionsByListID(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data){
            this.listOptionList = response.data;
            for(let i=0; i<this.listOptionList.length;i++){
              if(this.listOptionList[i].active=='1'){
                this.FilterSwitch.push(true);
              }else if(this.listOptionList[i].active=='0'){
                this.FilterSwitch.push(false);
              }

              if(this.listOptionList[i].effective_start_date == "0000-00-00 00:00:00"){
                this.listOptionList[i].effective_start_date = null;
               }else {
                this.listOptionList[i].effective_start_date = this.dateParser.parse(this.listOptionList[i].effective_start_date);
               }
              if(this.listOptionList[i].effective_end_date == "0000-00-00 00:00:00"){
                this.listOptionList[i].effective_end_date = null;
               }else {
                this.listOptionList[i].effective_end_date = this.dateParser.parse(this.listOptionList[i].effective_end_date);
               }
               
            }
          }
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  resetCache(list_id){
    for (let key in api_params){
      const value = api_params[key];
      if(value.includes(list_id)){
        this.shareData.resetServiceCache(value,true);
        break;
      }
     }
  }
  updateEffectiveDates(listOption){
      this.beforeSave(listOption);
      this.shareData.showHideLoader('show');
      this.settingService.updateEffectiveDates(listOption).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code == 0){
          this.toasterService.success(response.msg);
          this.getOptionsByListID(this.list_id);
          this.resetCache(this.list_id);
        }else if(response.code == -1){
          this.toasterService.success(response.msg);
        }
        else {
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.error?err.error.message : err.message);
      });
  }
  beforeSave(obj){
      if(obj.effective_start_date){
        obj.effective_start_date = this.dateParser.format(obj.effective_start_date);
        obj.effective_start_date = convertDate(obj.effective_start_date);
      }else{
        obj.effective_start_date = "";
      }
      if(obj.effective_end_date){
        obj.effective_end_date = this.dateParser.format(obj.effective_end_date);
        obj.effective_end_date = convertDate(obj.effective_end_date);
      }else{
        obj.effective_end_date = "";
      }
      delete obj.active;
      delete obj.list_id;
      delete obj.option_id;
      delete obj.practice_id;
      delete obj.title;
  }
  getToday() {
    var d = new Date();
    var newDate = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return this.dateParser.parse(newDate);
  }
}
