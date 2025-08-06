import { Component, OnInit, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import { BillingService } from 'src/app/Billing/billing.service';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, api_params } from '../../services';
import { NgbModalRef, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { formatDate } from '@angular/common';
import { OnChanges } from '@angular/core';
import { Observable } from 'rxjs';

@Component({
  selector: 'generate-claim',
  templateUrl: './generate-claim.component.html',
  styleUrls: ['./generate-claim.component.css']
})
export class GenerateClaimComponent implements OnInit,OnChanges {

  @Input ('selectedclaimslist') selectedclaimslist:any = [];
  @Input('Inputs') Inputs =new Object({
    IsListOption: false,
    From:'',
    selectedclaim:null,
    IsShowStatusAlert:false,
    list_type : '',
    IsGrayIcon:false
  });
  @Input('dos_date') dos_date = null;
  @Output ('reLoadSearch') reLoadSearch= new EventEmitter();
  alertModalRef: NgbModalRef;
  incompleteClaims = [];
  allreadyCreatedClaims = [];
  invalidAmountClaims=[];
  GenerateClaimForStatus = ['6','14','15','16','17','24'];
  enableGenerateDropdownClaimBtn = true;
  enableGenerateClaimMenuBtn = true;
  current_practice_id = localStorage.getItem('current_practice_id');
  @ViewChild('statusAlertPopup')statusAlertPopup;

  constructor(
    private billingService : BillingService,
    private toasterService : ToastrService,
    private shareData : ShareDataService,
    private modalService : NgbModal,
  ) { }

  ngOnInit() {
    // if(this.current_practice_id == '102' || this.current_practice_id == '204' || this.current_practice_id == '449' ){
    //   let dos_date_convert = (this.dos_date && typeof this.dos_date == 'object')?  this.shareData.convertDate(this.dos_date) : this.dos_date;
    //   if(formatDate(dos_date_convert,'yyyy-MM-dd','en_US')>'2023-12-31'){
    //     this.enableGenerateDropdownClaimBtn = false;
    //     if(!this.Inputs['IsListOption']){
    //       this.enableGenerateClaimMenuBtn = false;
    //     }

    //   }

    // }
  }


  ngOnChanges(changes){
    // if(changes['selectedclaimslist'] 
    // && changes['selectedclaimslist']['currentValue'] 
    // && changes['selectedclaimslist']['currentValue'].length>0){
    //   let claims = changes['selectedclaimslist']['currentValue'];
    //   if(this.current_practice_id == '102' || this.current_practice_id == '204' || this.current_practice_id == '449' ){
    //     if(claims.filter(x=>formatDate(x.dos_date,'yyyy-MM-dd','en_US')>'2023-12-31' && x.selected==true).length){
    //       this.enableGenerateClaimMenuBtn = false;
    //       console.log("CC:",claims);
    //     }else{
    //       this.enableGenerateClaimMenuBtn = true;
    //     }
    //   }else{
    //     this.enableGenerateClaimMenuBtn = true;
    //   }
    // }
    // else{
    //   this.enableGenerateClaimMenuBtn = true;
    // }
  }

  generateClaimAction(submit_type,scrub_charge_only:boolean=false): Observable<any> | any{
    if(this.Inputs["selectedclaim"]) {

      if(this.Inputs["From"] == 'charge')
      {
        if(!this.checkClaimStatus(this.Inputs["selectedclaim"]))
          return false;
      }

      this.selectedclaimslist=[];
      this.selectedclaimslist.push(this.Inputs["selectedclaim"]);

      if(!scrub_charge_only && submit_type == 'E' && (this.Inputs["selectedclaim"]["submit_insurance_id"] <= 0 || this.Inputs["selectedclaim"]["is_electronic_claim"] == false))
      {
        this.showEDISubmitInsuranceAlert(this.selectedclaimslist.length > 1 ? true : false);
        return;
      }
     
   }

    if(this.selectedclaimslist.length > 0){
      
      let selectedRows = []; 
      this.selectedclaimslist.forEach(element => {
        selectedRows.push({
          billing_provider_id:element["billing_provider_id"],
          location_id:element["location_id"],
          billing_charge_id: element["billing_charge_id"] ? element["billing_charge_id"] :  element["id"],
          billing_claim_id: element["billing_claim_id"] ? element["billing_claim_id"] :  null,
          appointment_type_id: element["appointment_type_id"] ? element["appointment_type_id"] :  null,
          plan_id:element["plan_id"],
        });
      });
    
      var params = {
          claim_params : selectedRows,
          clearing_house_id :  "",
          submit_type:submit_type,
          is_rebilled: this.Inputs["is_rebilled"] ? this.Inputs["is_rebilled"] : 0 ,
          list_type: this.Inputs["list_type"] ? this.Inputs["list_type"] : null,
          batch_type: selectedRows[0]["appointment_type_id"] ? selectedRows[0]["appointment_type_id"] :  null,
      };
      if(this.Inputs && this.Inputs['is_submitted']){
        params['is_submitted'] = this.Inputs['is_submitted'];
      }
      console.log(params);
      if(!scrub_charge_only){
        this.shareData.showHideLoader('show');
        this.billingService.generate_claim(params).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.shareData.showHideLoader('hide');
            if(this.Inputs["From"] == 'charge')
            {
              if(!this.showMessage(response))
                 this.statusAlert(response.data,true);
              else
                 this.statusAlert(response.data,false);
            }
            else
            {
              this.showMessage(response)
              this.statusAlert(response.data,true);
            }
            this.discardRoutes();
    
          }else if(response.code==-1){
            this.showMessage(response,true);
  
            if(this.Inputs["From"] == 'charge')
               this.statusAlert(response.data,false);
            else
               this.statusAlert(response.data,true);
  
            this.discardRoutes();
  
          }else if(response.code==1){
              this.toasterService.info(response.msg);
          }
        },err=>{
          this.toasterService.error(err.message);
          this.shareData.showHideLoader('hide');
        });
      }else{
        return this.billingService.scrub_billing_charge_and_update_error_json(params);
      }
     
    }
    else {
      this.toasterService.info("Please select any claim"); 
    }
  }

  discardRoutes()
  {
    if(this.Inputs["From"] == 'clean')
    {
      this.shareData.discardRoutes('incomplete');
      this.shareData.discardRoutes('claim-files');
    }
  }

  showMessage(response,Iserror=false){

    var msg = response.msg;
    var is_error = Iserror;
    if(response.data && response.data.length>0)
    {

      var  success_claims =  response.data.filter(p=>p.billing_charges_info.map(p=>p.claim_status == 1).filter(q=>q == true).length);
      if(success_claims.length > 0)
      {
        is_error = false;
        msg = success_claims.length + ' Batch(s) Created Successfully!';
      } 
      else
      {
        msg = 'Batch Not Created Successfully!';
        is_error = true;
      }
        
    }
    
    if(is_error || Iserror)
      this.toasterService.error(msg);
    else
      this.toasterService.success(msg);

      return is_error;
  }

  getfromObject(obj,Is_errorsOnly=false)
  {
    var msg = "";
    if(obj)
    {
      Object.entries(obj).forEach((item,key)=>{

        if(item.length > 0 )
        {
          if(typeof  item[1] === 'string')
              msg += item[1] + ". \n";
          else{
            Object.keys(item[1]).forEach((val,key) => {
              if(Is_errorsOnly)
              {
                if(item[0] == 'errors')
                   msg += item[1][val] ? item[1][val] : '';
              }
              else
              {
                if(item[0]!='errors')
                {
                  var items = item[key+1];
                  if(Array.isArray(items))
                  {
                    msg += this.getfromObject(items);
                    // items.forEach((val,key) => {
                    //   Object.keys(val).forEach((v,k) => {
                    //     msg += this.getvalue(val[v]);
                    //   });
                    // });
                  }
                  else
                  {
                    msg += item[1][val] ? this.getvalue(item[1][val]) : '';
                  }
                } 
                else
                  msg += item[1][val] ? item[1][val] : '';
              }
            });
          }
        }
      });
    }
    
    return msg;
  }

  getvalue(obj)
  {
    var error="";
    if(obj['isRequired'])
        error = obj['isRequired']['message'];
    else if(obj['minlength'])
        error = obj['minlength']['message'];
    else if(obj['maxlength'])
        error = obj['maxlength']['message'];
    else if(obj['checkValidity'])
        error = obj['checkValidity']['message'];
    else if(obj['checkRadio'])
        error = obj['checkRadio']['message'];

    return error;
  }

  checkClaimStatus(claim)
  {
        let isok = false;
        if(claim.plan){
          isok = claim.plan != 'Self Pay' && claim.plan != 'Patient';
        }else if(claim.current_responsible){
          isok = claim.current_responsible != 'Self Pay' && claim.plan != 'Patient';
        }
        isok
        && this.GenerateClaimForStatus.filter(p=>p == claim.billing_claim_status ).length > 0
        && claim.submit_insurance_id > 0
        //&& claim.cob_claims == true
        && claim.is_electronic_claim == true
        ? true : false;

        if(!isok)
          this.toasterService.info('EDI Submit Insurance is not selected for this Plan.');

        return isok;
  }

statusAlert(data,IsReload=false)
{
  if(!this.Inputs["IsShowStatusAlert"])
  {
    this.reLoadSearch.emit({IsReload:IsReload});
    return;
  }

  this.incompleteClaims = [];
  this.allreadyCreatedClaims = [];
  this.invalidAmountClaims = [];
  if(data)
  {
    data.forEach(element => {

      if(element.claim_already_generated)
      {

        element.claim_already_generated.billing_charge_ids.split(',').forEach(id => {
          id = id.split(' ').join("");
          let obj = this.selectedclaimslist.filter(p=> (p.id == id || p.billing_charge_id == id));
          if(obj.length > 0)
          {
            this.allreadyCreatedClaims.push({
              id:id,
              dos: obj[0].dos_date ? obj[0].dos_date : obj[0].dos_start,
              patient_name: obj[0].full_name?obj[0].full_name:obj[0].patient_name,
              amount: obj[0].total_charge_amount ? obj[0].total_charge_amount : obj[0].claim_amount,
              error_info: element.claim_already_generated.message
            });
          }
        });
        
      }
      if(element.invalid_claim_amount)
      {

        element.invalid_claim_amount.billing_charge_ids.split(',').forEach(id => {
          id = id.split(' ').join("");
          let obj = this.selectedclaimslist.filter(p=> (p.id == id || p.billing_charge_id == id));
          if(obj.length > 0)
          {
            this.invalidAmountClaims.push({
              id:id,
              dos: obj[0].dos_date ? obj[0].dos_date : obj[0].dos_start,
              patient_name: obj[0].full_name?obj[0].full_name:obj[0].patient_name,
              amount: obj[0].total_charge_amount ? obj[0].total_charge_amount : obj[0].claim_amount,
              error_info: element.invalid_claim_amount.message
            });
          }
        });
        
      }

      if(element.billing_charges_info instanceof Array)
      {
        element.billing_charges_info.forEach(item => {
          if(item.claim_status == 0)
          {
            let obj = this.selectedclaimslist.filter(p=> (p.id == item.billing_charge_id || p.billing_charge_id == item.billing_charge_id));
            if(obj.length > 0 
              && this.allreadyCreatedClaims.filter(p=>p.id == obj[0].id ).length <=0
              && this.invalidAmountClaims.filter(p=>p.id == obj[0].id ).length <=0 )
            {
              this.incompleteClaims.push({
                dos: obj[0].dos_date ? obj[0].dos_date : obj[0].dos_start,
                patient_name: obj[0].full_name?obj[0].full_name:obj[0].patient_name,
                amount: obj[0].total_charge_amount ? obj[0].total_charge_amount :  obj[0].claim_amount,
                error_info: this.getfromObject(item.error_info)
              });
            }
          }
        });
      }
    });
  }
  


  if(this.incompleteClaims.length > 0 || this.allreadyCreatedClaims.length > 0 )
  {
    this.alertModalRef = this.modalService.open(this.statusAlertPopup, {ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false, size:'lg',windowClass: 'md-modal-window'});
    this.alertModalRef.result.then((res) => { 
      //on close
    },()=>{
      //on dismiss
    });
  }
  this.reLoadSearch.emit({IsReload:IsReload});
}

showEDISubmitInsuranceAlert(isMultiple=false)
{
  if(isMultiple)
     this.toasterService.info('EDI Submit Insurance is not selected for some of the selected claim Plans.');
  else
     this.toasterService.info('EDI Submit Insurance is not selected for this Plan.');
}

}
