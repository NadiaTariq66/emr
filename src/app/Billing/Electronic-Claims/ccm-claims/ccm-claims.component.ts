import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-ccm-claims',
  templateUrl: './ccm-claims.component.html',
  styleUrls: ['./ccm-claims.component.css']
})
export class CcmClaimsComponent implements OnInit,OnDestroy {

  constructor( public router: Router,
    private shareData : ShareDataService) { }

  ngOnInit() {
  }
  ngOnDestroy(){
    this.shareData.discardRoutes('ccm-claims/clean');
    this.shareData.discardRoutes('ccm-claims/incomplete');
    this.shareData.discardRoutes('ccm-claims/claim-files');
  }

}
