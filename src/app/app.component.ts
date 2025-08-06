import { Component, HostListener, OnInit, ViewChild, TemplateRef, OnDestroy } from '@angular/core';
import { ShareDataService } from './shared/services/share-data/share-data.service';
import {NgbModal, NgbModalConfig, NgbTimepickerConfig} from '@ng-bootstrap/ng-bootstrap';
import { RequestCache } from './shared/services/request-cache.service';
import { Router, RouterEvent, RouteConfigLoadStart, RouteConfigLoadEnd } from '@angular/router';
import { VersionCheckService } from './shared/services/version-check.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: [
    './app.component.css'
  ],
  providers: [NgbModalConfig, NgbModal]
})
export class AppComponent implements OnInit {
  
  title = 'app';
  unsavedForms:any;
  showRouteLoadIndicator: boolean;
  constructor(
    public shareData:ShareDataService,
    public cache: RequestCache,
    public config: NgbModalConfig, 

    public modalService: NgbModal,
    private router : Router,
    private versionCheckService : VersionCheckService
  ){
    config.backdrop = 'static';
    config.keyboard = false;
    this.showRouteLoadIndicator = false;
    var asyncLoadCount = 0;
    router.events.subscribe(
      ( event: RouterEvent) : void => {
          if ( event instanceof RouteConfigLoadStart ) {
              asyncLoadCount++;
          } else if ( event instanceof RouteConfigLoadEnd ) {

              asyncLoadCount--;
          }
          this.showRouteLoadIndicator = !! asyncLoadCount;
          if(this.showRouteLoadIndicator){
            this.shareData.showHideLoader('show');
          }else{
            this.shareData.showHideLoader('hide');

          }

      }
  );
  }

  @ViewChild("unsavedFormsTemplate") private unsavedFormsModal: TemplateRef<any>;

  @HostListener('window:beforeunload', ['$event'])
  doBeforeUnload($event) {
    // return false;
    if(this.shareData.unsaveForms.length > 0){
      this.unsavedForms = this.shareData.unsaveForms;
      this.modalService.open(this.unsavedFormsModal);
      // console.log("unsaved data", this.unsavedForms);
      $event.return = false;
      $event.returnValue = false;
      return false;
    }
  }

  @HostListener('window:onload', ['$event'])
  onload($event) {}

  ngOnInit(){
    this.versionCheckService.versionUpdatePopupStatus();
    this.versionCheckService.initVersionCheck();
    let discardRoutes:any = [];
    localStorage.setItem('discardRoutes',JSON.stringify(discardRoutes));
    this.cache.initCache();
    // console.log("discard routes --- app component",localStorage.getItem('discardRoutes'))
  }
  
}
