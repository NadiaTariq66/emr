import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-denial-claims-listing',
  templateUrl: './denial-claims-listing.component.html',
  styleUrls: ['./denial-claims-listing.component.css']
})
export class DenialClaimsListingComponent implements OnInit {

  
 //#region " Private Properties "

 @Input('patient_id') patient_id = "";
 @Input('popupSettings') popupSettings:any = {view:'template'};
 current_Tab = 'professional';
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
     this.shareData.discardRoutes('denied-claims/dental');
     this.shareData.discardRoutes('denied-claims/professional');
   }else{
     this.shareData.discardRoutes('denied-claims/professional');
   }
   this.shareData.clearLocalData("denial-claims-listing");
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
