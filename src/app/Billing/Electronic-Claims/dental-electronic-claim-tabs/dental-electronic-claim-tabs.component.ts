import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-dental-electronic-claim-tabs',
  templateUrl: './dental-electronic-claim-tabs.component.html',
  styleUrls: ['./dental-electronic-claim-tabs.component.css']
})
export class DentalElectronicClaimTabsComponent implements OnInit,OnDestroy {

  constructor( public router: Router,
    private shareData : ShareDataService) { }

  ngOnInit() {
  }
  ngOnDestroy(){
    this.shareData.discardRoutes('dental/clean');
    this.shareData.discardRoutes('dental/incomplete');
    this.shareData.discardRoutes('dental/claim-files');
  }
}
