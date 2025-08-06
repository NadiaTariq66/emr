import { Component, OnInit, OnDestroy, Input} from '@angular/core';
import { SettingService, ShareDataService, PatientService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { pagination_setting } from 'src/environments/environment';
import { Patient } from 'src/app/shared/models/Patient';
@Component({
  selector: 'app-admission-discharge-listing',
  templateUrl: './admission-discharge-listing.component.html',
  styleUrls: ['./admission-discharge-listing.component.css']
})
export class AdmissionDischargeListingComponent implements OnInit,OnDestroy {

  @Input('activeID') selectedIndex:number = -1;
  
  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting.ellipses,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }

  admissionsDischargeList = [];
  Patient : Patient;
  patientSubscription;
  admissionCollapsible : Array<any> = [false];
  is_add_admission: boolean = true;
  pid:string;
  constructor(
    private settingService : SettingService,
    private patientService : PatientService,
    private toasterService : ToastrService,
    private router : Router,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
    this.pid = localStorage.getItem('pid');
    this.getCurrentPatient();
    this.getPatientAdmissionDateList();
  }
 
 
  ngOnDestroy(){
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
  }
  getPatientAdmissionDateList(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        pid:this.pid?this.pid:''
      }
    }
   
    // this.shareData.showHideLoader('show');
    this.patientService.getPatientAdmissionDateList(paramObj).subscribe(res=>{
    var response = res['response'];
    // this.shareData.showHideLoader('hide');
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          this.admissionsDischargeList = response.data;
          let filteredParentArray = this.admissionsDischargeList.filter((element) => element.discharged == false);
          let filteredChildArray = this.admissionsDischargeList.filter((element) => element.children.some((subElement) => subElement.discharged == false));
          
          if(filteredParentArray.length > 0 || filteredChildArray.length > 0) {
            this.is_add_admission = false;
          }
        }
      }
    },err=>{
    // this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
   
  }
  getCurrentPatient(){
      this.patientSubscription = this.shareData.currentPatient.subscribe(res => {
        this.Patient = res;
      });   
  }

  addAdmission(action,admission,infoType){
      if(admission) {
        admission.infoType = infoType;
      }
      localStorage.setItem('admissionObj',JSON.stringify(admission));
      if(action == 'edit'){
        this.router.navigate(['patient/'+this.pid+'/profile/admission/edit-admission'], { queryParams: { id: admission.id } });
      }else if(action == 'discharge'){
        this.router.navigate(['patient/'+this.pid+'/profile/admission/discharge-admission'], { queryParams: { id: admission.id } });
      }
      else{
        this.router.navigate(['patient/'+this.pid+'/profile/admission/add-admission']);
      }
  }

  loadAdmissionsDischargeListing(pageNo){
    this.getPatientAdmissionDateList(pageNo);
  }

}
