import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BillingService } from 'src/app/Billing/billing.service';
import { ShareDataService } from '../../services';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit, ViewChild, ElementRef, Input } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { pagination_setting } from 'src/environments/environment';

@Component({
  selector: 'app-patient-detail-popup',
  templateUrl: './patient-detail-popup.component.html',
  styleUrls: ['./patient-detail-popup.component.css']
})
export class PatientDetailPopupComponent implements OnInit {
  
  @Input('chargeID') chargeID = '';
  popupSettings:any = {
    view:'popup'
  };
  ClaimDetailResponse = {
    BillingCharge: {},
    Status :'',
    BillingClaim: {id:''},
    DenialData: {
      DOS:'',
      rendering_provider:'',
      location:'',
      cpt_codes:'',
      icd_codes:'',
      plan_balance:'',
      patient_balance:''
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
        policy_number:'',
        type:'',
        category:''

      },
      location:''
  };

  constructor(
    private modalService : NgbModal,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
  ) { }

  ngOnInit() {

    this.getAdditionalDetail();
  }
  getAdditionalDetail(){

    if(this.chargeID){

      var paramObj = {
        params : {
          id :  this.chargeID,
          is_payments_info_required : 1
        }
      }
    
    
      this.shareData.showHideLoader('show');
      this.billingService.getChargeListing(paramObj).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      this.initResponseObject();
        if(response.code==0){
          if(response.data){
            let data = response.data;
            // PATIENT DATA
            this.ClaimDetailResponse.PatientData.fname = data.Patient.fname;
            this.ClaimDetailResponse.PatientData.mname = data.Patient.mname;
            this.ClaimDetailResponse.PatientData.lname = data.Patient.lname;
            this.ClaimDetailResponse.PatientData.age = data.Patient.age;
            this.ClaimDetailResponse.PatientData.sex = data.Patient.sex;
            this.ClaimDetailResponse.PatientData.postal_code = data.Patient.postal_code;
            this.ClaimDetailResponse.PatientData.city = data.Patient.city;
            this.ClaimDetailResponse.PatientData.state = data.Patient.State;
            this.ClaimDetailResponse.PatientData.full_name = data.Patient.full_name;
            this.ClaimDetailResponse.PatientData.mrn = data.Patient.mrn;
            this.ClaimDetailResponse.PatientData.DOB = data.Patient.DOB;
            // INSURANCE DATA
            let InsuranceArray = data.BillingChargeInsurance.filter(item=>item.responsible_party==data.responsible_party);
            let InsuranceData = InsuranceArray.length>0?InsuranceArray[0]:{};
            if(InsuranceData){
              this.ClaimDetailResponse.ResponsibleInsuranceCompany.plan_name = InsuranceData.plan_name;
              this.ClaimDetailResponse.ResponsibleInsuranceCompany.policy_number = InsuranceData.policy_number;
              this.ClaimDetailResponse.ResponsibleInsuranceCompany.type = InsuranceData.type;
              this.ClaimDetailResponse.ResponsibleInsuranceCompany.category = InsuranceData.category_name;
            }
            // CHARGE DATA
            this.ClaimDetailResponse.DenialData.DOS = data.dos_date;
            this.ClaimDetailResponse.DenialData.rendering_provider = data.rendering_provider;
            this.ClaimDetailResponse.DenialData.location = data.location;
            this.ClaimDetailResponse.DenialData.plan_balance = data.plan_balance;
            this.ClaimDetailResponse.DenialData.patient_balance = data.patient_balance;
            let cptCode =  data.BillingChargeProcedure.map(item => {
              // Check if the pseudo_code key exists and has a value
              if (item.cpt_code && item.cpt_code.pseudo_code) {
                  return item.cpt_code.pseudo_code;
              } else {
                  return item.cpt;
              }
          });          
            this.ClaimDetailResponse.DenialData.cpt_codes = cptCode.join(',');
            let icdCode = data.icd_10_codes.map(item=>item.code);
            this.ClaimDetailResponse.DenialData.icd_codes = icdCode.join(',');
            this.ClaimDetailResponse.Status = data.status;
            this.ClaimDetailResponse.BillingCharge['id']=this.chargeID;
            this.ClaimDetailResponse.location=data.location;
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
      this.toasterService.warning("This Patient Record Does not Exist.");
    }

    
  }
   initResponseObject(){
    this.ClaimDetailResponse = {
      BillingCharge: {},
      Status :'',
      BillingClaim: {id:''},
      DenialData: {
        DOS:'',
        rendering_provider:'',
        location:'',
        cpt_codes:'',
        icd_codes:'',
        plan_balance:'',
        patient_balance:''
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
        policy_number:'',
        type:'',
        category:''
      },
      location:""
    };
  }
   openFinancialSummary(popupRef) {

    this.popupSettings['chargeId'] = this.ClaimDetailResponse.BillingCharge['id'];
    this.popupSettings['view'] = 'popup';
    this.popupSettings['modal'] = this.modalService.open(popupRef, { ariaLabelledBy: 'modal-basic-title', backdrop: 'static', keyboard: false, size: 'lg' });

  }
}
