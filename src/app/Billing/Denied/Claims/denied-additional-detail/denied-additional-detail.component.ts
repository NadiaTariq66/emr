import { Component, OnInit, ViewChild, ElementRef, Input } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from 'src/app/Billing/billing.service';
import { ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-denied-additional-detail',
  templateUrl: './denied-additional-detail.component.html',
  styleUrls: ['./denied-additional-detail.component.css']
})
export class DeniedAdditionalDetailComponent implements OnInit {

  @Input('charge_procedure_id') charge_procedure_id = '';
  @Input('patient_payment_detail_id') patient_payment_detail_id = '';
  @ViewChild('followNote') followNote : ElementRef<any>;
  ClaimsReasonsList = [];
  Notes = "";
  ClaimDetailResponse = {
    BillingCharge: {},
    BillingChargeProcedure: {
      denial_claim_status:'',
      assign_to_user:''
    },
    BillingClaim: {id:''},
    DenialData: {
      denial_code:'',
      denial_code_reason:'',
      denial_date:'',
      claim_no:'',
      payer_claim_no:'',
      cpt_code:'',
      icd_codes:'',
      denial_amount:''
    },
    PatientData: {
      fname:'',
      mname:'',
      lname:'',
      age:'',
      DOB:'',
      sex:'',
      mrn:'',
      street:'',
      phone_cell:'',
      postal_code:'',
      city:'',
      state:'',
      full_name:''
    },
    ResponsibleInsuranceCompany:
      {
        plan_name:'',
        Address: {
          email:'',
          fax:'',
          mobile:'',
          home:'',
          work:'',
          line1:'',
          line2:'',
          contact_person:'',
          city:'',
          address_text:''
        }
      },
    ViewEraData: {
      era_claim_id:'',
      era_file_id:'',
      check_no:''
    },
    denial_follow_up_notes: []
  };
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  popupSettings:any = {
    view:'popup'
  };
  selectMessage = "Please select a record first."; 
  eobParameters: any = {
   era_claim_ids : '',
   screen:'era_listing',
   trace_no:'',
   era_status: '1',
 };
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
  
  constructor(
    private modalService : NgbModal,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
  ) { }

  ngOnInit() {

    this.getAdditionalDetail();

    this.ClaimsReasonsList.push({
      id:1,
      full_name:'Jhon Smith',
      dos:'01/03/2020',
      rendring_provider:'Dr. James Smith',
      assigned:'DR. James Waiter',
      plan:'UNITED HEALTHCARE',
      status:'New',
      cpt:'99213',
      icd:'B22,C34',
      amount:200,
      date:'01/03/2020',
    });
  }

  getAdditionalDetail(){

    if(this.charge_procedure_id){

      var paramObj = {
        params : {
          id :  this.charge_procedure_id,
          patient_payment_detail_id:this.patient_payment_detail_id
        }
      }
    
      let selfObj = this;
      this.shareData.showHideLoader('show');
      this.billingService.getDenialClaimAdditionalDetail(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      this.initResponseObject();
        if(response.code==0){
          if(response.data){
            selfObj.ClaimDetailResponse = response.data;
            let cptCodeObj = selfObj.ClaimDetailResponse.BillingChargeProcedure && selfObj.ClaimDetailResponse.BillingChargeProcedure['cpt_code']? JSON.parse(selfObj.ClaimDetailResponse.BillingChargeProcedure['cpt_code']):null;
            if(cptCodeObj && cptCodeObj.pseudo_code){
              selfObj.ClaimDetailResponse.DenialData.cpt_code = cptCodeObj.pseudo_code; 
            }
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

  SaveNotes()
  {
    if(this.Notes)
    {
      this.shareData.showHideLoader('show');
      var paramObj = [{
          billing_charge_procedure_ids: this.charge_procedure_id,
          notes:this.Notes,
          billing_claim_id : this.ClaimDetailResponse.BillingClaim.id,
          assigned_user:0
      }]
      this.billingService.saveUserAndFollowupNotes(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            this.toasterService.success(response.msg);
            this.Notes = "";
            this.getAdditionalDetail();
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

  onChange()
  {
    if(this.Notes.indexOf(' ') == 0)
    {
      this.Notes = '';
      this.followNote.nativeElement.value = "";
    }
      
  }

  initResponseObject(){
    this.ClaimDetailResponse = {
      BillingCharge: {},
      BillingChargeProcedure: {
        denial_claim_status:'',
        assign_to_user:''
      },
      BillingClaim: {id:''},
      DenialData: {
        denial_code:'',
        denial_code_reason:'',
        denial_date:'',
        claim_no:'',
        payer_claim_no:'',
        cpt_code:'',
        icd_codes:'',
        denial_amount:''
      },
      PatientData: {
        fname:'',
        mname:'',
        lname:'',
        age:'',
        DOB:'',
        sex:'',
        mrn:'',
        street:'',
        phone_cell:'',
        postal_code:'',
        city:'',
        state:'',
        full_name:''
      },
      ResponsibleInsuranceCompany:
      {
        plan_name:'',
        Address: {
          email:'',
          fax:'',
          mobile:'',
          home:'',
          work:'',
          line1:'',
          line2:'',
          contact_person:'',
          city:'',
          address_text:''
        }
      },
      ViewEraData: {
        era_claim_id:'',
        era_file_id:'',
        check_no:''
      },
      denial_follow_up_notes: []
    };
  }
 

   view835(popupRef)
   {
    if(this.ClaimDetailResponse.ViewEraData['era_file_id'])
    {
      var paramObj = {
        params: {
          id: this.ClaimDetailResponse.ViewEraData['era_file_id']
        }
      };
  
      this.shareData.showHideLoader('show');
      this.billingService.searchERA(paramObj).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
  
            this.popupSettings.EDIString = "";
            response.data.forEach(era => {
              this.popupSettings.EDIString += era.EraFile.file_text + " \n ";
            });
  
            this.popupSettings.Title = 'View ERA File';
            this.popupSettings.modal = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false });
  
          }
          else
            this.toasterService.info('No EDI file found.');
        }
        else
          this.toasterService.error(response.msg);
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
    }
    else {
      this.toasterService.info(this.selectMessage);
    }
   }

   viewEOB(popupRef)
   {
    this.eobParameters.era_claim_ids = this.ClaimDetailResponse.ViewEraData['era_claim_id'] ? this.ClaimDetailResponse.ViewEraData['era_claim_id'] : '';
  
    if (this.eobParameters.era_claim_ids && this.eobParameters.era_claim_ids.split(',').length > 0)
      this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });
    else
      this.toasterService.info(this.selectMessage);
   }

   openFinancialSummary(popupRef) {

    this.popupSettings['chargeId'] = this.ClaimDetailResponse.BillingCharge['id'];
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });

  }
   
}
