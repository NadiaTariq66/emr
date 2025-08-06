import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-denied-follow-up',
  templateUrl: './denied-follow-up.component.html',
  styleUrls: ['./denied-follow-up.component.css']
})
export class DeniedFollowUpComponent implements OnInit {

  @Input('chargeId') chargeId :0;

  FollowUpNotesList=[];
  Collapsible : Array<any> = [true];
  Notes = "";
  SelectedProcedures = [];
  @ViewChild('followNote') followNote : ElementRef<any>;
  constructor(
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
  ) { }

  ngOnInit() {
    this.getDenialFollowup();
  }

  getDenialFollowup(){
    
    if(this.chargeId>0){

      var paramObj = {
        params : {
          id :  this.chargeId,
        }
      }
    
      this.shareData.showHideLoader('show');
      this.billingService.getDenialFollowUpNotes(paramObj).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
          if(response.code==0 && response.data){
              var data = response.data;
              if(data.length>0){
                data.forEach(element => {

                  // denial_detail_list
                  this.FollowUpNotesList.push({
                    check_number: element.check_number,
                    billing_charge_id: element.billing_charge_id,
                    claim_number: element.claim_number,
                    billing_claim_id: element.billing_claim_id,
                    patient_payment_id: element.patient_payment_id,
                    payment_created: element.payment_created,
                    payment_updated: element.payment_updated,
                    payment_user_name: element.payment_user_name,
                    denial_detail_list: this.getDetailList(element.denial_detail_list)
                  });
                  this.Collapsible.push(true);
                });
              }
              else{
                this.toasterService.error("No follow up note found for this charge.");
              }
              
              
          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
      });
    }
    else{
      this.toasterService.warning("no record found.");
    }
  }

  getDetailList(denial_detail_list){
    var detail = [];
    denial_detail_list.forEach(element => {

      // Add Groups
      element.group_code_list.forEach((code,index) => {
        detail.push({
          billing_charge_procedure_id :element.billing_charge_procedure_id,
          cpt_code : index == 0 ? element.cpt_code : '',
          group_code :code.group_code,
          reason_code :code.reason_code,
          is_note:false,
          selected:false,
          description:code.reason_code_description,
          created_by_name:'',
          created:'',
        });
      });
      
      var is_any = detail.length>0 ? true : false;
         
      // Add Notes
      element.denial_follow_up_notes.forEach((notes,index) => {
        detail.push({
          billing_charge_procedure_id :element.billing_charge_procedure_id,
          cpt_code : is_any == false && index == 0 ? element.cpt_code : '',
          group_code :'',
          reason_code :'',
          is_note:true,
          selected:false,
          description:notes.notes,
          created_by_name:notes.created_by_name,
          created:notes.created,
        });
      });
      
    });
    return detail;
  }

  SaveNotes()
  {
    if(this.Notes && this.SelectedProcedures.length>0)
    {
      this.shareData.showHideLoader('show');
      var paramObj =[];
      this.SelectedProcedures.forEach(element => {
        paramObj.push({
          billing_charge_procedure_ids: element.billing_charge_procedure_ids,
          notes:this.Notes,
          billing_claim_id : element.billing_claim_id,
          assigned_user:0
        });
      });
      this.billingService.saveUserAndFollowupNotes(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            this.toasterService.success(response.msg);
            //this.UpdateNotesList(charge_procedure_ids)
            this.Notes = "";
          }
          else if (response.msg)
            this.toasterService.error(response.msg);
        }else {
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
  }

  selectProcedure(notes_detail){
  
    notes_detail.selected=!notes_detail.selected;
    this.getSelectedProcedures();
  }

  getSelectedProcedures()
  {
    // get selected Claims.
    this.SelectedProcedures = [];
    this.FollowUpNotesList.forEach(element => {
       var selected =   element.denial_detail_list.filter(x=>x.selected == true);
       if(selected && selected.length>0){
          this.SelectedProcedures.push({
            billing_claim_id: element.billing_claim_id,
            billing_charge_procedure_ids : selected.map(p=>p.billing_charge_procedure_id).join(',')
        });
       }
    });
  }

  onChange()
  {
    if(this.Notes.indexOf(' ') == 0)
    {
      this.Notes = '';
      this.followNote.nativeElement.value = "";
    }
      
  }

}
