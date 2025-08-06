import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { api_params } from './serviceUrls';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AppVersionUpdatePopupComponent } from '../components/app-version-update-popup/app-version-update-popup.component';

@Injectable({
    providedIn : 'root',
  })
export class VersionCheckService {
    // this will be replaced by actual hash post-build.js
    private currentVersion = localStorage.getItem('currentVersion') || '{{POST_BUILD_ENTERS_VERSION_HERE}}';
    private url =  '/version.json';
    private versionCheckFrequency = environment.versionCheckTimeOut;
    
    constructor(
        private http: HttpClient,
        private modalService : NgbModal
        ) {}

    /**
     * Checks in every set frequency the version of frontend application
     * @param {number} frequency - in milliseconds, defaults to 30 seconds
     */
    public initVersionCheck() {
        setInterval(() => {
            this.checkVersion();
        }, this.versionCheckFrequency);
    }
    public versionUpdatePopupStatus(){
        let is_version_update_popup_open = localStorage.getItem('is_version_update_popup_open');
        if(is_version_update_popup_open == 'true'){
            localStorage.setItem('is_version_update_popup_open','false');
        }
    }
    private checkVersion() {
        let obj = {};
        obj['displayLoader'] = false;
        // timestamp these requests to invalidate caches
        this.http.get(api_params.GET_VERSION_URL,{params:obj}).subscribe((res: any) => {
                let response = res['response'];
                if(response && response['data']){
                    const version = response['data']['version'];
                    const hash = response['data']['hash'];
                    // const hashChanged = this.hasVersionChanged(this.currentVersion, hash);
                    const hashChanged = this.hasVersionChanged(this.currentVersion, version);

                    console.log('hashChanged:====');
                    console.log('hashChanged:'+ hashChanged);
                    // If new version, do something
                    if (hashChanged) {
                        console.log("Inside hash changed:");
                        this.currentVersion = version;
                        localStorage.setItem('currentVersion', version);
                        // ENTER YOUR CODE TO DO SOMETHING UPON VERSION CHANGE
                        // for an example: location.reload();
                        const modalRef = this.modalService.open(AppVersionUpdatePopupComponent,{keyboard:false,backdrop : 'static'});
                        modalRef.componentInstance.version = version; //version
                        localStorage.setItem('is_version_update_popup_open','true');
                    }
                    else{
                        console.log("Inside hash changed Else Case:");
                        // let is_version_update_popup_open = localStorage.getItem('is_version_update_popup_open');
                        // console.log("Local Storage vrsion:",is_version_update_popup_open);
                        // if(is_version_update_popup_open == 'false'){
                        //     const modalRef = this.modalService.open(AppVersionUpdatePopupComponent,{keyboard:false,backdrop : 'static'});
                        //     modalRef.componentInstance.version = version; //version
                        //     localStorage.setItem('is_version_update_popup_open','true');
                        // };
                    }
                    // store the new Version so we wouldn't trigger versionChange again
                    // only necessary in case you did not force refresh
                    this.currentVersion = version;
                    // this.currentVersion = hash;
                }
            },
            (err) => {
                // console.error(err, 'Could not get version');
            }
        );
    }

    /**
     * Checks if Version has changed.
     * This file has the JS Version, if it is a different one than in the version.json
     * we are dealing with version change
     * @param currentVersion
     * @param newVersion
     * @returns {boolean}
     */
    private hasVersionChanged(currentVersion, newVersion) {

        console.log('currentVersion::',currentVersion);
        console.log('newVersion::',newVersion);
        if (!currentVersion || currentVersion === '{{POST_BUILD_ENTERS_VERSION_HERE}}') {
            return false;
        }
        console.log('hasVersionChanges::',currentVersion !== newVersion);
        return currentVersion !== newVersion;
    }
}