import { Component, Input, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { BillingService } from 'src/app/Billing/billing.service';
import { pagination_setting } from 'src/environments/environment';
import { SettingService, ShareDataService } from '../../services';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from '../../common/common-lib';

@Component({
  selector: 'app-sync-billing-charge-insurance',
  templateUrl: './sync-billing-charge-insurance.component.html',
  styleUrls: ['./sync-billing-charge-insurance.component.css']
})
export class SyncBillingChargeInsuranceComponent implements OnInit {
  @Input('pid') pid = '';
  @Input('chargeID') chargeID = '';
  @Input('insuranceId') insuranceId:any = '';
  @Input('insuraceForm') insuraceForm;
  @Input('insuranceObj') insuranceObj:any;
  @Input('isCallFromCharge') isCallFromCharge:boolean=false;
  current_charge:any= { id: '', selected: '', patient_balance: '',patient_name:'', plan_balance: '', patient_dob: '', dos_date: '',
   plan:'',is_insurance_exist:'',responsible_party:"",appointment_type_name:"",appointment_type_id:'',billing_claim_status_text:""};
  chargeList = [];
  selectedChargeList = [];
  isAnyChargeToSelect: boolean = false;
  isSelectAll : boolean = false;
  btnQuickLinksStatus : boolean = false;
  searchType : string = 'all'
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
   private billingService : BillingService,
   private shareData : ShareDataService,
   private toasterService : ToastrService,
   private settingService : SettingService,
   private dateParser: NgbDateParserFormatter,
 ) {  }

  ngOnInit() {
   this.searchCharges();
  }
  searchCharges(currPage = 1){
    this.pagination.page = currPage;
    var paramObj = {
      params : {
        page : this.pagination.page,
        start : '0',
        limit : this.pagination.limit,
        response : 'detailed'
      }
    }
    if(this.pid){
      paramObj.params['pid'] = this.pid?this.pid:'';
    }
    if(this.chargeID){
      paramObj.params['id'] = this.chargeID?this.chargeID:'';
    }

   
    this.shareData.showHideLoader('show');
    this.billingService.getChargeListing(paramObj).subscribe(res=>{
    var response = res['response'];
    this.shareData.showHideLoader('hide');
     this.isSelectAll=false;
     this.selectedChargeList=[];
     this.chargeList = [];
      if(response.code==0){
        this.pagination.collectionSize = response['meta']['count'];
        if(response.data){
          if(!this.isCallFromCharge){
            this.chargeList = response.data;
          }else{
            this.done(response.data);
          }
          this.formateList();
        }
      }else{
       this.toasterService.error(response.msg);
      }
    },err=>{
    this.shareData.showHideLoader('hide');
    this.toasterService.error(err.message);
    });
  }
  formateList(){
    this.chargeList.forEach(element => {
      element['selected'] = false;
      if(element['plan_balance']>0 || element['patient_balance']>0){
        this.isAnyChargeToSelect = true;
      }
    });
  }
    done(data){
      this.current_charge.patient_name= data['Patient'].full_name;
      this.current_charge.id= data.id;
      this.current_charge.selected=false;
      this.current_charge.patient_balance= data.patient_balance;
      this.current_charge.plan_balance= data.plan_balance;
      this.current_charge.patient_dob= data['Patient'].DOB;
      this.current_charge.dos_date=data.dos_date;
      this.current_charge.plan=data.plan;
      this.current_charge.is_insurance_exist=data.is_insurance_exist;
      this.current_charge.responsible_party=data.responsible_party;
      this.current_charge.appointment_type_name=data.appointment_type_id=='1'?"Professional":(data.appointment_type_id=='4'?"Institutional":(data.appointment_type_id=='2'?"Dental":''));
      this.current_charge.appointment_type_id=data.appointment_type_id;
      this.current_charge.billing_claim_status_text=data.billing_claim_status_text;
      this.chargeList.push(this.current_charge);
   }
   loadChargeListing(pageNo){
    this.isSelectAll=false;
    this.selectedChargeList = [];
    if(this.searchType=='all'){
      this.searchCharges(pageNo);
    }
  }
    selectCharge(charge,evt){
      if(evt.target.checked && this.chargeList.filter(x => x.selected == true).length>=this.pagination.limit){
        this.toasterService.info("You can only select "+ this.pagination.limit+ " esuperbills at once.");
        evt.target.checked = false;
        return false;
      }
      if(charge.plan_balance>0 || charge.patient_balance>0){
        charge.selected = !charge.selected;
      }
      if(this.chargeList.length == this.chargeList.filter(x =>x.selected == true).length){
        this.isSelectAll=true;
      }else{
        this.isSelectAll=false;
      }

      if(this.chargeList.filter(x =>x.selected == false).length>0){
        this.btnQuickLinksStatus=false;
      }else{
        this.btnQuickLinksStatus=true;
      }
      this.getSelectedCharge();
    }
    selectAll(){
      this.isSelectAll = !this.isSelectAll;
      this.btnQuickLinksStatus=this.isSelectAll;
      var selected_count = 0;
      if(this.isSelectAll){
        this.chargeList.forEach(element => {
          if(element['patient_balance']>0 ||element['plan_balance']){
            if(selected_count >= this.pagination.limit){
              return false;
            }
            else{
              element.selected = true
            }
            selected_count++;
          }
        });
      }
      else{
        this.chargeList.filter(x =>x.selected = false);
      }
    if(this.isSelectAll && selected_count >= this.pagination.limit){
      this.toasterService.info(this.pagination.limit + " charges are selected.");
    }
    this.getSelectedCharge();
  }

  getSelectedCharge()
  {
    this.selectedChargeList = this.chargeList.filter(x=>x.selected == true);
  }
  syncInsurances(){
    if(this.selectedChargeList.length>0){
     
        var paramObj = {
        'billing_charge_id':this.getBillingChargeIDs(),
        'active':true,
        'insurance_id':this.isCallFromCharge?this.insuranceObj[0].id:this.insuranceId,
        }
        this.shareData.showHideLoader('show');
        this.settingService.syncBillingChargeInsurancesData(paramObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.shareData.showHideLoader('hide');
            this.toasterService.success(response.msg);
            this.searchCharges();
          }else{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);

        });
      }else{
        this.toasterService.info(!this.isCallFromCharge?'Please Select any charge.':'Please Select Charge.');
      }

  };

  getBillingChargeIDs(){
    let array=[];
    for(let i=0;i<this.selectedChargeList.length;i++){
      let index=array.indexOf(this.selectedChargeList[i].id);
      if(index==-1){
        array.push(this.selectedChargeList[i].id);
      }
    }
    return array.join(',');
  }
}
