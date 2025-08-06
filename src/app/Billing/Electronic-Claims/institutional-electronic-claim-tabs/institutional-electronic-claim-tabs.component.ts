import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-institutional-electronic-claim-tabs',
  templateUrl: './institutional-electronic-claim-tabs.component.html',
  styleUrls: ['./institutional-electronic-claim-tabs.component.css']
})
export class InstitutionalElectronicClaimTabsComponent implements OnInit,OnDestroy {

  constructor( public router: Router,
    private shareData : ShareDataService) { }

  ngOnInit() {
  }
  ngOnDestroy(){
    this.shareData.discardRoutes('institutional/clean');
    this.shareData.discardRoutes('institutional/incomplete');
    this.shareData.discardRoutes('institutional/claim-files');
  }
}
