import { Component, OnInit, OnDestroy } from '@angular/core';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';


@Component({
  selector: 'app-clearing-house-listing',
  templateUrl: './clearing-house-listing.component.html',
  styleUrls: ['./clearing-house-listing.component.css']
})
export class ClearingHouseListingComponent implements OnInit {
  
  searchType : string = 'all'
  clearingHouseList = [];
  keywordPagination = false;
  clearingHouseSearchField = '';

 /*******************************************
        Sorting Implementation
   ******************************************/
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  sortTable(prop: string,currOrder) {
    this.order = [];
    if(currOrder){
      this.order[prop] = currOrder;

    }else{
      this.order[prop] = -1;
    }
    this.path = prop.split('.')
    this.order[prop] = this.order[prop] * (-1); // change order
    return false; // do not reload
  }
  listSetting : any = {};
  listSettingFlag : boolean = false;
  defaultOptions : any = {};
  defaultSearch = false;


  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService

  ) { }

  ngOnInit() {
    this.searchClearingHouse();
  }

  searchClearingHouse(){
    var paramObj = {
      params : {
        start : '0',
      }
    }
   
    this.shareData.showHideLoader('show');
    this.settingService.getClearingHouseListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     
      if(response.code==0){
        if(response.data){
          this.clearingHouseList = response.data;
        }
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }

  addClearingHouse(){
    this.router.navigate(['setting/application-setup/add-clearing-house']);
  }
  // CHANGE STATUS ACTIVE / DEACTIVE 
  changeClearingHouseStatus(status){
    var paramObj = {params : {}}
    if(status.is_active==true){
      paramObj.params['is_active'] = "false"
    }else{
      paramObj.params['is_active'] = "true"

    }
    paramObj.params['id'] = status.id
    this.shareData.showHideLoader('show');
    this.settingService.updateStatusClearingHouse(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');

      if(response.code==0){
        this.toasterService.success(response.msg);
        this.searchClearingHouse();
      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
      this.shareData.showHideLoader('hide');
    });
  }
  
  //  REMOVE ACTION 
  deleteClearingHouse(id , popupRef){

    var paramObj = {params:{id : id}};
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');

        this.settingService.removeClearingHouse(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');

          if(response.code==0){
            this.toasterService.success(response.msg);
          }else{
            this.toasterService.error(response.msg);
            
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }
    });
    
  }

  editClearingHouse(clearing_house){
    this.searchClearingHouse();
    this.router.navigate(['setting/application-setup/edit-clearing-house'], { queryParams: { id: clearing_house } });
  }
}
