import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Practice } from '../../../models/Practice';
import { CommonService } from '../../../services/common/common.service';

@Component({
  selector: 'app-titlebar',
  templateUrl: './titlebar.component.html',
  styleUrls: ['./titlebar.component.css']
})
export class TitlebarComponent implements OnInit {

  constructor(private commonService : CommonService) { }
  @Output() loadCcmDataEvent: EventEmitter<any> =   new EventEmitter();
  ngOnInit() {
    this.currentLocationId = localStorage.getItem('current_location_id')
    this.currentLocationId='';
    localStorage.setItem('current_location_id',this.currentLocationId);
    
     this.currentPracticeId  = localStorage.getItem('current_practice_id');
    //this.localStore.set('current_practice_id',this.currentPracticeId);
    //this.loadingLocationListing();
    //this.loadingPracticeListing();
    this.loadingPracticeListing();
  }
  practiceList : Array<Practice> = [];
  locationList : Array<Location> = [];
  currentLocationId;
  currentPracticeId;

  resName = "detailed";
  page = '1';
  start = '0';
  limit = '1000';


  loadingPracticeListing(){
    this.commonService.getPracticeListing({
      params : {
        'page' :this.page,
        'start' : this.start,
        'limit' : this.limit,
        'user_id' :localStorage.getItem('user_id'),
        'response' : this.resName

     }
    }).subscribe(res=>{
      

      if(res['response']['code']==0){
        this.practiceList = res['response']['data']['practices'];
        this.practiceList.forEach(practice=>{
          this.locationList[practice.id] = practice.locations;
        });
        
      }

    },err=>{
      console.log('PracListingErr:',err);

    });

  }
  changingPractice(event){
    if(event.target.value!=''){
      this.currentPracticeId = event.target.value;

    }else{
     // this.currentPracticeId = this.localStore.get('default_practice_id');
//     this.currentPracticeId = this.localStore.get('current_practice_id');
     this.currentPracticeId = localStorage.getItem('current_practice_id');

    }
    //this.localStore.set('current_practice_id',this.currentPracticeId);
   localStorage.setItem('current_practice_id',this.currentPracticeId);
    this.currentLocationId='';
    localStorage.setItem('current_location_id',this.currentLocationId);
   // this.loadingLocationListing();
    this.loadCcmDataEvent.emit();
   // this.loadingCCMData();
  }
  changingLocation(event){
    this.currentLocationId = event.target.value;
 //   this.localStore.set('current_location_id',this.currentLocationId);
    localStorage.setItem('current_location_id',this.currentLocationId);
    this.loadCcmDataEvent.emit();

    //this.loadingCCMData();
    
  }
  // sendBreadcrumbs(breadcrumbsArr){
  // }
}
