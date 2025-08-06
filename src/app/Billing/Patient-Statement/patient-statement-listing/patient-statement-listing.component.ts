import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';

@Component({
  selector: 'app-patient-statement-listing',
  templateUrl: './patient-statement-listing.component.html',
  styleUrls: ['./patient-statement-listing.component.css']
})
export class PatientStatementListingComponent implements OnInit,OnDestroy {

  pid = "";
  clearing_house_id = "";
  dunning_message = "";
  paramSubscription;
  constructor(
    public router : Router,
    private shareData : ShareDataService,
    private billingService : BillingService,
    private toasterService : ToastrService,
    private route : ActivatedRoute ,
  ) { }

  ngOnInit() {

    this.searchStatementSettings();
    if(this.router.url.indexOf('/patient/')>-1)
    {
      //this.pid = localStorage.getItem('pid');
      this.paramSubscription = this.route.parent.parent.params.subscribe(param=>{
        this.pid = param.id;
  
      });
    }

  }

  openTab(screen)
  {
    if(screen == 'submitted')
    {
      if(this.pid)
         this.router.navigate(['/patient/'+this.pid+'/billing/statements/submitted']);
      else
         this.router.navigate(['/billing/patient-statements/submitted']);
    }
    else if(screen == 'pending')
    {
      if(this.pid)
         this.router.navigate(['/patient/'+this.pid+'/billing/statements/pending']);
      else
         this.router.navigate(['/billing/patient-statements/pending']);
    }
    else if(screen == 'upload')
    {
      if(this.pid)
         this.router.navigate(['/patient/'+this.pid+'/billing/statements/upload']);
      else
         this.router.navigate(['/billing/patient-statements/upload']);
    }

  }

  //This function is only used to get dunning message value
  //From statement setting
  searchStatementSettings(){
    this.billingService.getPatientStatementSettingList({}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          if(response.data[0]){
            this.clearing_house_id = response.data[0]['clearing_house_id'] ? response.data[0]['clearing_house_id'] : '';
            this.dunning_message = response.data[0]['dunning_message'] ? response.data[0]['dunning_message'] : '';
            localStorage.setItem('patient_statement_dunning_message',this.dunning_message);
            localStorage.setItem('patient_statement_clearing_house_id',this.clearing_house_id);
            localStorage.setItem('finance_charges',response.data[0]['finance_charges'] ? response.data[0]['finance_charges'] : '');
            localStorage.setItem('print_count',response.data[0]['print_count'] ? response.data[0]['print_count'] : '');
            this.shareData.setPatientStatementSettings(response.data[0]);
          }else{
            this.shareData.setPatientStatementSettings(null);
          }
        }else{
          this.shareData.setPatientStatementSettings(null);
        }
      }else if(response.code==-1){
        this.shareData.setPatientStatementSettings(null);
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.setPatientStatementSettings(null);
      this.toasterService.error(err.message);
    });
  }

  ngOnDestroy(){
    this.shareData.discardRoutes('patient-statements/pending');
    this.shareData.discardRoutes('patient-statements/submitted');
    this.shareData.discardRoutes('patient-statements/upload');
    this.shareData.discardRoutes('statements/pending');
    this.shareData.discardRoutes('statements/upload');
    this.shareData.discardRoutes('statements/submitted');
    localStorage.removeItem('patient_statement_dunning_message');
    localStorage.removeItem('patient_statement_clearing_house_id');
    localStorage.removeItem('finance_charges');
    localStorage.removeItem('print_count');

    if(this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
  }
}
