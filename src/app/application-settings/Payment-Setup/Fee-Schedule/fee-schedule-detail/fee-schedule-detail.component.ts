import { Component, Input, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-fee-schedule-detail',
  templateUrl: './fee-schedule-detail.component.html',
  styleUrls: ['./fee-schedule-detail.component.css']
})
export class FeeScheduleDetailComponent implements OnInit {
  @Input('feeScheduleID') feeScheduleID = '';
  filteredLocations = [];
  filteredProviders = [];
  filteredPlans = [];
  feeScheduleLocationData = [];
  feeScheduleProviderData = [];
  feeSchedulePlanData = [];
  constructor(
    private settingService : SettingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
  ) { }

  ngOnInit() {
    this.getFeeScheduleData(this.feeScheduleID);
  }
  getFeeScheduleData(id){
    var paramObj = {
      params : {
        id : id,
        detail : 1
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getFeeScheduleListing(paramObj).subscribe(res=>{

      var response = res['response'];
      if(response.code==0){
        if(response.data){
          this.feeScheduleLocationData = response.data['AdminFeeScheduleLocation'];
          this.filteredLocations = [...this.feeScheduleLocationData];
          this.feeScheduleProviderData = response.data['AdminFeeScheduleRenderingProvider'];
          this.filteredProviders = [...this.feeScheduleProviderData];
          this.feeSchedulePlanData = response.data['AdminFeeSchedulePlan'];
          this.filteredPlans = [...this.feeSchedulePlanData];

        }
        this.shareData.showHideLoader('hide');
      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  onSearch(event: KeyboardEvent,parameter): void {
    const searchText = (event.target as HTMLInputElement).value.toLowerCase();
    
    if(parameter == 'location'){
      this.filteredLocations = this.feeScheduleLocationData.filter(location =>
        location.toLowerCase().includes(searchText)
      );
    }
    else if(parameter == 'provider'){
      this.filteredProviders = this.feeScheduleProviderData.filter(provider =>
        provider.toLowerCase().includes(searchText)
      );
    }
    else if(parameter == 'plan'){
      this.filteredPlans = this.feeSchedulePlanData.filter(plan =>
        plan.toLowerCase().includes(searchText)
      );
    }
  }
}
