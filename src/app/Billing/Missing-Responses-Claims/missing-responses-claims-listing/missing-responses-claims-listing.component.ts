import { Component, OnInit , Input, OnDestroy } from '@angular/core';
import { ShareDataService } from 'src/app/shared';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-missing-responses-claims-listing',
  templateUrl: './missing-responses-claims-listing.component.html',
  styleUrls: ['./missing-responses-claims-listing.component.css']
})
export class MissingResponsesClaimsListingComponent implements OnInit,OnDestroy {

  
  //#region " Private Properties "

  isdentalEnableSubscription:Subscription = null;
  isDentalEnabled : boolean = null;
  isInstitutionalEnableSubscription:Subscription = null;
  isInstitutional : boolean = null;
  //#endregion 

  //#region " Hook Ups "

  constructor(
    public router : Router,
    private shareData : ShareDataService,
  ) { }

  ngOnInit() {

    this.subscribeDentalPracticeStatus();
    this.subscribeInstitutionalPracticeStatus();
  }

  ngOnDestroy(){

    if(this.isdentalEnableSubscription){
      this.isdentalEnableSubscription.unsubscribe();
    }

    if(this.isDentalEnabled){
      this.shareData.discardRoutes('missing-responses-claims/dental');
      this.shareData.discardRoutes('missing-responses-claims/professional');
    }else{
      this.shareData.discardRoutes('missing-responses-claims/professional');
    }

    if(this.isInstitutionalEnableSubscription){
      this.isInstitutionalEnableSubscription.unsubscribe();
    }
  }

  //#endregion 


  subscribeDentalPracticeStatus(){

    this.isdentalEnableSubscription = this.shareData.dentalModuleStatusObs.subscribe(dentalStatus=>{
      this.isDentalEnabled = dentalStatus;
      // if(dentalStatus){
      //   this.setDentalSettings();
      // }
    });
    
  }
  subscribeInstitutionalPracticeStatus(){
    this.isInstitutionalEnableSubscription = this.shareData.institutionalModuleStatusObs.subscribe(institutionalStatus=>{
      this.isInstitutional = institutionalStatus;
    });
  }
}
