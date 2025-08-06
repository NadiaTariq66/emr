import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ShareDataService } from 'src/app/shared';

@Component({
selector: 'app-electronic-claims-listing',
  templateUrl: './electronic-claims-listing.component.html',
  styleUrls: ['./electronic-claims-listing.component.css']
})
export class ElectronicClaimsListingComponent implements OnInit,OnDestroy {
  

  claimsListType = 'Clean';
  constructor(
    public router: Router,
    private shareData : ShareDataService) { }

  ngOnInit() {
    // this.shareData.setLocalData('electronic-claims-cache',{
    //   incomplete:true,
    //   clean : true,
    //   claim_file : true 
    // });
  }

  ngOnDestroy(): void {
    //this.shareData.clearLocalData('electronic-claims-cache');
    this.shareData.discardRoutes('clean');
    this.shareData.discardRoutes('incomplete');
    this.shareData.discardRoutes('claim-files');
  }

}
