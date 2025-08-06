import { Component, OnInit, OnDestroy } from '@angular/core';
import { ShareDataService } from '../../../services/share-data/share-data.service';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-active-patients',
  templateUrl: './active-patients.component.html',
  styleUrls: ['./active-patients.component.css'],
  providers: [NgbDropdownConfig]
})
export class ActivePatientsComponent implements OnInit , OnDestroy {

  activePatients:any;
  activePatientSub:any;
  routeParamSub:any;
  selectedPid:any;
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  constructor(private ShareData: ShareDataService,
  private router: Router,
  private dropdownConfig : NgbDropdownConfig,
  private route:ActivatedRoute) {
    dropdownConfig.autoClose = true;

   }

  ngOnInit() {
    this.activePatientSub = this.ShareData.activeNavItemsSubject.subscribe(data=>{
      if(data){
        if(data.patients && data.patients.length>0){
          this.selectedPid = data.currentPatientId;

        }

      }
      this.activePatients = data.patients || [];
    });
    // this.routeParamSub = this.route.params.subscribe(param=>{
    //   debugger
    //   this.selectedPid = param.id;
    // });
  }
  ngOnDestroy(){
    if(this.activePatientSub){
      this.activePatientSub.unsubscribe();
    }
  }
  removeActivePatient(p){
    // debugger;
    this.ShareData.removeActivePatient(p.pid);
    //  if(p.pid == this.route.snapshot.params['id']){
    var cUrl = this.router.url;
    if(cUrl.indexOf(p.pid)>=0){
      if(this.activePatients.length > 0){
        this.router.navigate([this.activePatients[0].lastVisitedUrl]); 
      }else{
        this.router.navigate(['/']);
      }
    }
    // if(this.activePatients.length > 0){
    //   this.router.navigate([this.activePatients[0].lastVisitedUrl]); 
    // }else{
    //   this.router.navigate(['/']);
    // }
  }
  // openActivePatient(p){
  //   if(this.route.snapshot.params['id'] != p.pid){
  //     this.router.navigate([p.lastVisitedUrl],p.queryParams);
  //   }
  // }
}
