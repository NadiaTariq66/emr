import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-professional-electronic-claim-tabs',
  templateUrl: './professional-electronic-claim-tabs.component.html',
  styleUrls: ['./professional-electronic-claim-tabs.component.css']
})
export class ProfessionalElectronicClaimTabsComponent implements OnInit,OnDestroy {

  constructor( public router: Router,
    private shareData : ShareDataService) { }

  ngOnInit() {
  }
  ngOnDestroy(){
    this.shareData.discardRoutes('professional/clean');
    this.shareData.discardRoutes('professional/incomplete');
    this.shareData.discardRoutes('professional/claim-files');
  }
}
