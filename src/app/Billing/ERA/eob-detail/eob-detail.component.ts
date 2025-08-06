import { Component, OnInit, Input, ViewChild, TemplateRef } from '@angular/core';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService } from 'src/app/shared';
import { EOBDetail, ERAClaim, ERAClaimProcedure } from 'src/app/shared/models/PatientPayments/EOBDetail';
import { ClaimAdjustments } from 'src/app/shared/models/PatientPayments/ClaimAdjustments';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Codes } from 'src/app/shared/models/PatientPayments/Codes';

@Component({
  selector: 'app-eob-detail',
  templateUrl: './eob-detail.component.html',
  styleUrls: ['./eob-detail.component.css']
})
export class EobDetailComponent implements OnInit {

  //#region " Properties "

  @Input('InputParameters') InputParameters = {
    era_claim_ids : '',
    screen:'era_listing',
    trace_no:'',
    era_status: '',
    trace_id:'',
    searchByTraceID : false
  };
  paymentsParameters = {
    view: 'popup',
    chargeId: '',
    procedureList: [],
    claim: {},
    cheque: {}
  }
  modalRef: NgbModalRef;
  ProceduresList = [];
  Collapsibles: any[][] = [[false], [false]];
  ProviderPayments = null;
  public ChequeList: Array<EOBDetail> = [];
  @ViewChild('alertPopup') alertPopupRef : TemplateRef<any>;
  GroupCodes = ['CO','OA','PI','PR'];
  WriteOffReasonCodes = ["1", "2", "3", "45"];
  WriteOffGroupCodes = ["PR"];
  OtherTrasnfersReasonCodes = ["1", "2", "3"];
  OtherTrasnfersGroupCodes = ["CO", "OA", "PI","OTH"];
  //#endregion " Properties "


  //#region " Constructor and Component Hooks "
  btnQuickLinksStatus = true;
  constructor(
    private billingService: BillingService,
    private toasterService: ToastrService,
    private shareData: ShareDataService,
    private modalService: NgbModal,
  ) { }

  ngOnInit() {
    if(this.InputParameters.screen=='era_listing' || this.InputParameters.screen=='plb')
       this.searchEOBDetail();
    else if(this.InputParameters.screen=='era_log')
       this.searchEOBDetailFromERALog();
  }

  //#endregion " Constructor and Component Hooks "


  //#region " Private Methods "

  searchEOBDetail() {

    var paramObj = {
      params: {},
    }
    if(this.InputParameters.searchByTraceID){
      paramObj.params['trace_id']= this.InputParameters.trace_id 
    }
    else{
      paramObj.params['era_claim_ids']= this.InputParameters.era_claim_ids 
    }

    this.shareData.showHideLoader('show');
    this.billingService.searchERA(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      this.fillEOB(response.data);


    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  searchEOBDetailFromERALog() {
    
    var paramObj = {
      params: {
        trace_no:this.InputParameters.trace_no,
        era_claim_ids: this.InputParameters.era_claim_ids
      },
    }
    this.shareData.showHideLoader('show');
    this.billingService.searchERALog(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      this.fillEOB(response.data);
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }
  //#endregion " Private Methods "

  //#region " Helper Methods "

  fillEOB(data) {

    if (data && data.length > 0)
      data.forEach(item => {

        var eob = new EOBDetail();
        eob.payer_name = item.payer_name;
        eob.payer_address1 = item.payer_address1;
        eob.payer_address2 = item.payer_address2;
        eob.payer_city = item.payer_city;
        eob.payer_country_code = item.payer_country_code;
        eob.payer_state = item.payer_state;
        eob.payee_name = item.payee_name;
        eob.payee_address1 = item.payee_address1;
        eob.payee_address2 = item.payee_address2;
        eob.payee_city = item.payee_city;
        eob.payee_country_code = item.payee_country_code;
        eob.payee_state = item.payee_state;
        eob.provider_number = item.provider_no;
        eob.cheque_date = item.check_issue_date;
        eob.cheque_no = item.cheque_no;
        eob.payment_batch_id = item.batch_id;
        eob.batch_number = item.payment_batch_number;
        eob.check_amount = item.check_amount;
        eob.check_unpaid_amount = item.check_unpaid_amount;

        //Order Glossary By Group Code
        eob.glossary = [];
        if(item.glossary && item.glossary.length>0){
          
          eob.glossary =  item.glossary.filter(p=> this.GroupCodes.indexOf(p.code)<0);
          item.glossary.filter(p=> this.GroupCodes.indexOf(p.code)>=0).forEach(glo => {
            eob.glossary.unshift(glo);
          });

        }
        
        // PLB Provider Payments
        if (item.provider_payments && item.provider_payments.length>0) {
          this.ProviderPayments = item.provider_payments[0];
          this.ProviderPayments['provider_adjustments'].forEach(amt => {
            eob.total_provider_amt += parseFloat(amt.adjustment_amount);
          });
          
        }

        item.claims.forEach(claim => {

          var era_claim = new ERAClaim();
          era_claim.claim_id = claim.claim_id;
          era_claim.billing_claim_id = claim.billing_claim_id;
          era_claim.billing_charge_id = claim.billing_charge_id;
          era_claim.insurance_id = claim.insurance_id;
          era_claim.plan_id = claim.plan_id;
          era_claim.plan_name = claim.plan_name;
          era_claim.payment_by = claim.payment_by;
          era_claim.responsible_party = claim.responsible_party;
          era_claim.next_responsible_insurance_id = claim.next_responsible_insurance_id;
          era_claim.next_responsible_plan_id = claim.next_responsible_plan_id;
          era_claim.next_responsible_plan_name = claim.next_responsible_plan_name;
          era_claim.next_responsible_party = claim.next_responsible_party;
          era_claim.next_responsible_party = claim.next_responsible_party;

          era_claim.payment_type_id = claim.payment_method_id;
          era_claim.payment_type = claim.payment_method;

          era_claim.patient_name = claim.patient_name;

          if (claim.identification_code_qualifier == 'HN')
            claim.identification_code_qualifier = "HIC";
          else if (claim.identification_code_qualifier == '34')
            claim.identification_code_qualifier = "SSN";

          era_claim.identification_code_qualifier = claim.identification_code_qualifier;
          era_claim.identification_code = claim.identification_code;
          era_claim.acc = claim.acc;
          era_claim.icn = claim.icn;
          era_claim.ags = claim.ags;
          era_claim.moa = claim.moa;
          era_claim.patient_responsibility = parseFloat(claim.patient_responsibility_amount ? claim.patient_responsibility_amount : 0).toFixed(2);
          era_claim.cntl = claim.cntl;
          era_claim.cross_over = claim.cross_over;
          era_claim.cross_over_to = claim.cross_over_to;
          era_claim.cross_over_name = claim.cross_over_name;
          era_claim.interest_amount = parseFloat(claim.interest_amount ? claim.interest_amount : 0).toFixed(2);
          era_claim.chargeProcedurePayment = null; // pending
          era_claim.full_name = claim.full_name;
          if (claim.procedureList) {
            claim.procedureList.forEach(procedure => {

              var era_procedure = new ERAClaimProcedure();
              era_procedure.procedure_id = procedure.procedure_id;
              era_procedure.procedure_charge_id = procedure.procedure_charge_id;
              era_procedure.rendering_provider_name = procedure.rendering_provider;
              era_procedure.dos = procedure.dos;
              era_procedure.pos = procedure.pos;
              era_procedure.nos = Math.round(procedure.nos ? procedure.nos : 0).toString();
              era_procedure.cpt = procedure.cpt;
              era_procedure.modifiers = procedure.modifiers;
              era_procedure.billed = parseFloat(procedure.billed ? procedure.billed : 0).toFixed(2);
              era_procedure.allowed = parseFloat(procedure.allowed ? procedure.allowed : 0).toFixed(2);
              era_procedure.late_filling_reduction = parseFloat(procedure.late_filling_reduction ? procedure.late_filling_reduction : 0).toFixed(2);
              era_procedure.deductables = parseFloat(procedure.deductables ? procedure.deductables : 0).toFixed(2);
              era_procedure.co_insurance = parseFloat(procedure.co_insurance ? procedure.co_insurance : 0).toFixed(2);
              era_procedure.copay = parseFloat(procedure.copay ? procedure.copay : 0).toFixed(2);
              era_procedure.writeOff = parseFloat(procedure.writeOff ? procedure.writeOff : 0).toFixed(2);
              era_procedure.writeOffPR = parseFloat(procedure.writeOffPR ? procedure.writeOffPR : 0).toFixed(2);
              era_procedure.provider_paid_amount = parseFloat(procedure.provider_paid_amount ? procedure.provider_paid_amount : 0).toFixed(2);
              era_procedure.rem =  procedure.rem;
              era_procedure.is_denied = procedure.is_denied;
              era_procedure.expected_fee = procedure.expected_fee;

              var era_errors = claim.era_errors ? JSON.parse(claim.era_errors) : [];
              if (era_errors) {
                era_errors.forEach(error => {
                  if (error["status"] == 'false' && error["field_name"] == 'CPT' && error["id"] == procedure.procedure_id)
                    era_procedure.era_errors += error["field_name"] + ": " + error["error_message"] + " \n";
                });
              }

              // Claim Level Totals
              era_claim.total_billed += parseFloat(procedure.billed ? procedure.billed : 0);
              era_claim.total_allowed += parseFloat(procedure.allowed ? procedure.allowed : 0);
              era_claim.total_deductables += parseFloat(procedure.deductables ? procedure.deductables : 0);
              era_claim.total_co_insurance += parseFloat(procedure.co_insurance ? procedure.co_insurance : 0);
              era_claim.total_provider_paid += parseFloat(procedure.provider_paid_amount ? procedure.provider_paid_amount : 0);
              era_claim.total_writeOff += parseFloat(procedure.writeOff ? procedure.writeOff : 0);

              
              if(era_procedure.copay && (era_procedure.copay>0 || era_procedure.copay<0)){
                var co_ = new ClaimAdjustments();
                co_.group_code = 'PR';
                co_.reason_code = '3';
                co_.amount = era_procedure.copay;
                era_procedure.other_transfers.push(co_);
              }

              if(era_procedure.writeOff && (era_procedure.writeOff>0 || era_procedure.writeOff<0)){
                var wf_ = new ClaimAdjustments();
                wf_.group_code = 'CO';
                wf_.reason_code = '45';
                wf_.amount = era_procedure.writeOff;
                era_procedure.other_writeOffs.push(wf_);
              }

              if(procedure.other_writeOffs){
                procedure.other_writeOffs.forEach(wf => {
                  if (this.WriteOffReasonCodes.indexOf(wf.reason_code) == -1
                  && this.WriteOffGroupCodes.indexOf(wf.group_code) == -1)
                  {
                    var wf_ = new ClaimAdjustments();
                    wf_.group_code = wf.group_code;
                    wf_.reason_code = wf.reason_code;
                    wf_.amount = wf.amount ? wf.amount : 0;
                    wf_.other_amount = wf.other_wo_amount ? wf.other_wo_amount : 0;
                    wf_['is_denied']=procedure.is_denied;
  
                    era_procedure.other_writeOffs.push(wf_);
                    // era_claim.total_others += parseFloat(procedure.is_denied ? wf_.other_amount : wf_.amount);
                  }
                  
                });
              }

              if (procedure.other_transfers){
                procedure.other_transfers.forEach(ot => {
                  if (this.OtherTrasnfersReasonCodes.indexOf(ot.reason_code) == -1
                  && this.OtherTrasnfersGroupCodes.indexOf(ot.group_code) == -1)
                  {
                    var ot_ = new ClaimAdjustments();
                    ot_.group_code = ot.group_code;
                    ot_.reason_code = ot.reason_code;
                    ot_.amount = ot.amount ? ot.amount : 0;
                    ot_.other_amount = ot.other_pr_amount ? ot.other_pr_amount : 0;
                    ot_['is_denied']=procedure.is_denied;

                    era_procedure.other_transfers.push(ot_);
                    // era_claim.total_others += parseFloat(procedure.is_denied ? ot_.other_amount : ot_.amount);
                  }
                });
              }

               //CC-34555 add PR45 Row into other transfers Json to show and edit.
              if(era_procedure['writeOffPR'] && era_procedure['writeOffPR'] != 0){
                era_procedure.other_transfers.push(new ClaimAdjustments('', Codes.CoInsurence_GC , Codes.WriteOff_RC , era_procedure['writeOffPR'],false));
              }

              // SUM of write off, copay, other transfers, other write offs.
              era_procedure.other_transfers.forEach(element => {
                era_claim.total_others += parseFloat(element['is_denied'] ? element.other_amount : element.amount);
              });
              era_procedure.other_writeOffs.forEach(element => {
                era_claim.total_others += parseFloat(element['is_denied'] ? element.other_amount : element.amount);
              });

              era_claim.procedureList.push(era_procedure);

            });

          }

          // Cheque Level Totals
          eob.total_billed_amt += parseFloat(era_claim.total_billed);
          eob.total_allowed_amt += parseFloat(era_claim.total_allowed);
          eob.total_deductables_amt += parseFloat(era_claim.total_deductables);
          eob.total_co_insurance_amt += parseFloat(era_claim.total_co_insurance);
          eob.total_provider_paid_amt += parseFloat(era_claim.total_provider_paid);
          eob.total_others_amt += parseFloat(era_claim.total_others);

          eob.total_no_claims++;
          eob.claimList.push(era_claim);

        });

        this.ChequeList.push(eob);
      });


    // to set Collapsibles value by default false.
    this.ChequeList.forEach(eob => {
      this.Collapsibles.push([false]);

      eob.total_billed_amt = parseFloat(eob.total_billed_amt).toFixed(2);
      eob.total_allowed_amt = parseFloat(eob.total_allowed_amt).toFixed(2);
      eob.total_deductables_amt = parseFloat(eob.total_deductables_amt).toFixed(2);
      eob.total_co_insurance_amt = parseFloat(eob.total_co_insurance_amt).toFixed(2);
      eob.total_provider_paid_amt = parseFloat(eob.total_provider_paid_amt).toFixed(2);
      eob.total_provider_amt = parseFloat(eob.total_provider_amt).toFixed(2);
      eob.total_others_amt = parseFloat(eob.total_others_amt).toFixed(2);

      eob.claimList.forEach(claim => {
        
        claim.total_billed = parseFloat(claim.total_billed).toFixed(2);
        claim.total_allowed = parseFloat(claim.total_allowed).toFixed(2);
        claim.total_deductables = parseFloat(claim.total_deductables).toFixed(2);
        claim.total_co_insurance = parseFloat(claim.total_co_insurance).toFixed(2);
        claim.total_writeOff = parseFloat(claim.total_writeOff).toFixed(2);
        claim.total_provider_paid = parseFloat(claim.total_provider_paid).toFixed(2);
        claim.total_others = parseFloat(claim.total_others).toFixed(2);

      });

    });

  }

  linkProcedure(cpt) {

      // Show alert if selected CPT Code is diffrent then ERA.
      if(!cpt.Is_code_match){
        this.modalService.open(this.alertPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
          if(res == 'yes'){
            //Link Procedure
            this.updateProcedure(cpt);
          }
        });
    }else{
      //Link Procedure
      this.updateProcedure(cpt);
    }

  }

  updateProcedure(cpt)
  {
    var paramObj = {
      era_procedure_id: cpt.era_procedure_id,
      procedure_charge_id: cpt.charge_procedure_id,
      era_claim_id: cpt.era_claim_id,
    }

    this.shareData.showHideLoader('show');
    this.billingService.updateERAStatus(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {

        this.ChequeList.forEach((cheq, i) => {

          var clm = null;
          cheq.claimList.forEach(function (p, ix) {
            if (p.claim_id == cpt.era_claim_id) {
              clm = { claim: p, index: ix };
              return false;
            }

          });

          if (clm) {
            let index = clm["claim"].procedureList.findIndex(p => p.procedure_id == cpt.era_procedure_id);
            if (index >= 0) {
              this.ChequeList[i].claimList[clm["index"]].procedureList[index].procedure_charge_id = cpt.charge_procedure_id;
              this.ChequeList[i].claimList[clm["index"]].procedureList[index].era_errors = null;
            }

            return false;
          }

        });

        let index = this.paymentsParameters.procedureList.findIndex(p => p.procedure_id == cpt.era_procedure_id);
        if (index >= 0) {
          this.paymentsParameters.procedureList[index].procedure_charge_id = cpt.charge_procedure_id;
          this.paymentsParameters.procedureList[index].era_error = null;
        }

        //this.searchEOBDetail();
        this.toasterService.success('Procedure linked successfully.');
        //this.toasterService.success(response.msg);
        this.modalRef.close();
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  openLinkProcedure(popupRef, procedure, claim) {


    var paramObj = {
      params: {
        id: claim.billing_charge_id,
      }
    }

    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res => {
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if (response.code == 0) {
        if (response.data) {

          var procedures = response.data["BillingChargeProcedure"];
          this.ProceduresList = [];
          if(procedures && procedures.length>0){

            procedures.forEach(element => {

              var isActive = false;
              if(procedure.procedure_charge_id == element.id)
                  isActive = true;
  
              this.ProceduresList.push({
                era_procedure_id: procedure.procedure_id,
                charge_procedure_id: element.id,
                cpt_code: element.cpt_code.CPT_CODE,
                dos_start: element.dos_start,
                dos_end: element.dos_end,
                modifiers: element.modifiers,
                pointers: element.diagnosis_pointer && element.diagnosis_pointer.length > 0 ? element.diagnosis_pointer.map(p => p.code).join(',') : '',
                unit: element.unit,
                unit_type: element.unit_type,
                charge_amount: element.charge_amount,
                era_claim_id: claim.claim_id,
                isActive:isActive,
                Is_code_match : procedure.cpt ==  element.cpt_code.CPT_CODE
              });
            });
  
            this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', size: 'lg', windowClass: 'md-modal-window', keyboard: false });
            //this.modalRef = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
            this.modalRef.result.then(() => {
              //on close
            }, () => {
              //on dismiss
            });

          }
          else{
            this.toasterService.error('No Procedure found.');
          }

        }
        else if (response.msg)
          this.toasterService.error(response.msg);
      } else {
        this.toasterService.error(response.msg);
      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });

  }

  paymentSaved(event)
  {
     if(event.isSaved && event.Collapsible)
     {
          this.Collapsibles[event.Collapsible.i][event.Collapsible.j] = false;
          this.updateERAStatus(event.claim,'2', '1');
     }
  }

  updateERAStatus(claim, era_status, isMarkePosted = '0') {

      var paramObj = {
        era_claim_id: claim['claim_id'],
        era_status : era_status,
        is_mark_posted : isMarkePosted
      }

      this.shareData.showHideLoader('show');
      this.billingService.updateERAStatus(paramObj).subscribe(res => {
        this.shareData.showHideLoader('hide');

        // Disable Post Manual Button for this Claim.
        this.ChequeList.forEach(cheque => {
          cheque.claimList.forEach(clm => {
            if(clm.claim_id == claim.claim_id)
               clm.is_enable = false;
          });
        });

        //var response = res['response'];
        // if (response.code == 0) {
        //   this.toasterService.success(response.msg);
        // } else {
        //   this.toasterService.error(response.msg);
        // }
      }, err => {
        this.shareData.showHideLoader('hide');
        //this.toasterService.error(err.message);
      });
  }

  //#endregion " Helper Methods "
  eobAttachedClaimID = '';
  eobAttachedChargeID = '';
  viewEOBAttachments(popupRef,cheque){
    this.eobAttachedClaimID = '';
    this.eobAttachedChargeID = '';
    if(cheque && cheque.claimList && cheque.claimList.length>0){
      if(cheque.claimList[0]['billing_charge_id']){
        this.eobAttachedChargeID = cheque.claimList[0]['billing_charge_id'];
      }
      if(cheque.claimList[0]['billing_claim_id']){
        this.eobAttachedClaimID = cheque.claimList[0]['billing_claim_id'];
      }
    }
    this.modalService.open(popupRef,{size:'lg'});
  }




}
