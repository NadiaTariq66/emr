import { Component, Input, OnDestroy } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { RequestCache } from 'src/app/shared/services/request-cache.service';
import { ShareDataService } from "../../services";
@Component({
    selector: 'app-version-update-popup',
    templateUrl: './app-version-update-popup.component.html'
  })
  export class AppVersionUpdatePopupComponent {
    constructor(
        public activeModal: NgbActiveModal,
        private cache : RequestCache,
        private shareData : ShareDataService
    ) {}
    @Input('version') version = '';
    access_token = localStorage.getItem('access_token');
    ngOnDestroy(){
        
    }
    currentVersion = '';
    logout(){
        this.currentVersion = localStorage.getItem('currentVersion')
        localStorage.clear();
        var cookies = document.cookie.split(";");
        for (var i = 0; i < cookies.length; i++) {
            var cookie = cookies[i];
            var eqPos = cookie.indexOf("=");
            var name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
        }
        this.cache.resetCache();
        localStorage.clear();
        this.shareData.resetActiveItems();
        // this.unSubscribeResetStopWatchEvent();
        // this.authService.logoutUser().subscribe(res=>{
        //   this.router.navigate(['/login']);
        // });
        localStorage.setItem('currentVersion', this.currentVersion);
        window.location.reload();
        setTimeout(() => {
            window.location.reload();
        }, 2000);
        setTimeout(() => {
            window.location.reload();
        }, 3000);
    }
  }
  