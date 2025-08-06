import { Component, OnInit, Input } from '@angular/core';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-patient-statement-history',
  templateUrl: './patient-statement-history.component.html',
  styleUrls: ['./patient-statement-history.component.css']
})
export class PatientStatementHistoryComponent implements OnInit {

  @Input('SelectedObject') SelectedObject = {
    patient_statement_id : 0,
    billing_charge_id : 0
  }
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  HistoryList = [];

  constructor(
    private billingService : BillingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
  ) { }

  ngOnInit() {

    if(this.SelectedObject.billing_charge_id > 0)
       this.getPatientStatementHistory();
  }

  getPatientStatementHistory(){

    var paramObj = {
      params : {
        patient_statement_id : this.SelectedObject.patient_statement_id,
        billing_charge_id : this.SelectedObject.billing_charge_id
      }
    }
    
    this.shareData.showHideLoader('show');
    this.billingService.getPatientStatementHistory(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.HistoryList = [];
      if(response.code==0){
        if(response.data){
          this.HistoryList = response.data;
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
   
  }
}
