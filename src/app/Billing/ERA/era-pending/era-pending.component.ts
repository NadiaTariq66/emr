import { Component, OnInit, Input, ComponentFactoryResolver, ViewContainerRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, AdvanceSearchTemplateService, api_params } from 'src/app/shared';
import { Router } from '@angular/router';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-era-pending',
  templateUrl: './era-pending.component.html',
  styleUrls: ['./era-pending.component.css']
})
export class EraPendingComponent implements OnInit {

  //#region " Properties "

  eraSettings={
    searchOptionURL:api_params.GET_ERA_SEARCH_URL,
    era_status: '1', //'unposted'
    is_denied :false
  }

  //#endregion " Properties "

  //#region " Constructor and Component Hooks "

  constructor(
      private billingService : BillingService,
      private toasterService : ToastrService,
      private modalService : NgbModal,
      private shareData : ShareDataService,
      private resolver: ComponentFactoryResolver,
      private containerRef: ViewContainerRef,
      private advanceTemplateService: AdvanceSearchTemplateService,
      private router : Router,
    ){}

  ngOnInit() {

  }

  //#endregion " Constructor and Component Hooks "

  //#region " Private Methods "

  //#endregion " Private Methods "

  //#region " Helper Methods "

  //#endregion " Helper Methods "
 
}



