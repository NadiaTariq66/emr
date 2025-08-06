import { Component, OnInit, ComponentFactoryResolver, ViewContainerRef, Input } from '@angular/core';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService, AdvanceSearchTemplateService, api_params } from 'src/app/shared';
import { Router } from '@angular/router';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-era-posted',
  templateUrl: './era-posted.component.html',
  styleUrls: ['./era-posted.component.css']
})
export class EraPostedComponent implements OnInit {

  //#region " Properties "

  eraSettings={
    searchOptionURL:api_params.GET_ERA_SEARCH_URL,
    era_status: '2', //'posted'
    is_denied :false
  }

  
  //#endregion " Properties "

  //#region " Constructor and Component Hooks "

  constructor(){}

  ngOnInit() {

  }

  //#endregion " Constructor and Component Hooks "
 
  //#region " Private Methods "

  //#endregion " Private Methods "

  //#region " Helper Methods "
  
  //#endregion " Helper Methods "
  
  //#region " Pagination and KeyWord Search Methods "

  //#endregion " Pagination and KeyWord Search Methods "
  


}
