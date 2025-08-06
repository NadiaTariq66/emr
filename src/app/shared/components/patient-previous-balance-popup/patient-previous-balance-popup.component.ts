import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { pagination_setting } from 'src/environments/environment';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
@Component({
  selector: 'app-patient-previous-balance-popup',
  templateUrl: './patient-previous-balance-popup.component.html',
  styleUrls: ['./patient-previous-balance-popup.component.css']
})
export class PatientPreviousBalancePopupComponent implements OnInit {
  @Input('selectedPatient') selectedPatient: {};
  modal=null;
  collapsible = [false];
  formSubmitted = [false];
  pagination:any = {
    page:1,
    limit:pagination_setting.limit,
    maxSize:pagination_setting.maxSize,
    rotate : pagination_setting.rotate,
    ellipses : pagination_setting,
    boundaryLinks : pagination_setting.boundaryLinks,
    currentPage:1,
    collectionSize:0
  }
  constructor(
    private settingService : SettingService,
    private modalService : NgbModal,
    private fb: FormBuilder,
    private shareData : ShareDataService,
    private toasterService : ToastrService,
    private currencyPipe : CurrencyPipe
  ) { }

  ngOnInit() {
  }
/*******************************************
    Sorting Implementation
******************************************/
    path: string[] = [];
    order : Array<any> =[]; //Asc on first click
    sortTable(prop: string,currOrder) {
      this.order = [];
      if(currOrder){
        this.order[prop] = currOrder;
  
      }else{
        this.order[prop] = -1;
      }
      this.path = prop.split('.')
      this.order[prop] = this.order[prop] * (-1); // change order
      return false; // do not reload
    }
  /*******************************************/
  patientPreviousBalanceList = [];
  selectedIndex = -1;
  getPreviousBalanceData(currPage=1,popupRef){
    this.pagination.page = currPage;
    let paramObj = {
      params : { 
        'page' : this.pagination.page,
        'limit': this.pagination.limit,
        'pid': this.selectedPatient && this.selectedPatient["pid"] ? this.selectedPatient["pid"]:''
      }
    }
    this.shareData.showHideLoader('show');
      this.patientPreviousBalanceList = [];
      this.settingService.getPreviousBalanceData(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if(response.code==0){
          if(response.data && response.data.length > 0){
            this.pagination.collectionSize = response['meta']['total'];
            this.patientPreviousBalanceList = response.data;
            this.patientPreviousBalanceList.forEach((item,index)=>{
              item['credit_amount'] = parseFloat(item['credit_amount']);
              item['debit_amount'] = parseFloat(item['debit_amount']);
              item['credit_settle'] = parseFloat(item['credit_settle']);
              item['debit_settle'] = parseFloat(item['debit_settle']);

            });
            this.initForm();
            this.formSubmitted = [false];
            this.createDebitCreditBalanceFields(response.data);
          }
          this.modal= this.modalService.open(popupRef,{ariaLabelledBy: "modal-basic-title",backdrop: "static",keyboard: false,size: "lg"});
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      })
  }
  
  changeListingPage(pageNo,popupRef){
    this.pagination.currentPage = pageNo;
    this.pagination.page = pageNo;
    this.getPreviousBalanceData(this.pagination.currentPage,popupRef);
  }

  openPreviousBalancePopup(popupRef){
    if(this.selectedPatient && this.selectedPatient["pid"]){
      this.getPreviousBalanceData(1,popupRef);
    }else{
      this.toasterService.error("PID is required.");
    }
  }
  debitCreditForm;
  initForm(){
    this.debitCreditForm = this.fb.group({
      debitCreditBalances : this.fb.array([
      ])
    });
  }

  public get debitCreditControlsArr(): FormArray {
    return this.debitCreditForm.get('debitCreditBalances') as FormArray;
  };
  createDebitCreditBalanceFields(data){
    for(let i = 0;i<data.length;i++){
      let debitVal : any = 0;
      let creditVal : any = 0;
      if(data[i]['is_settled_amount'] || data[i]['debit_balance']<=0){
        debitVal = {};
        debitVal['disabled'] = true;
        debitVal['value'] = '';
      }
      if(data[i]['is_credit_settled'] || data[i]['credit_balance']<=0){
        creditVal = {};
        creditVal['disabled'] = true;
        creditVal['value'] = '';
      }
      this.debitCreditControlsArr.push(
        this.fb.group({
          debit_settle : [debitVal,[Validators.min(0.01),Validators.max(data[i]['debit_balance'])]],
          credit_settle: [creditVal,[Validators.min(0.01),Validators.max(data[i]['credit_balance'])]],
        })
      );
    }
  }
  getBalance(ctrlName,balance,i){
    if(ctrlName == 'debit'){
      let ctrlVal = this.debitCreditControlsArr.at(i).get('debit_settle').value;
      ctrlVal = ctrlVal?parseFloat(ctrlVal) : 0;
      let totalSum = (balance.debit_settle + ctrlVal)
      if(totalSum>balance.debit_amount){
        return this.currencyPipe.transform(balance.debit_balance);
      }else{
        return this.currencyPipe.transform(balance.debit_amount - totalSum);
      }
    }else if(ctrlName == 'credit'){
      let ctrlVal = this.debitCreditControlsArr.at(i).get('credit_settle').value;
      ctrlVal = ctrlVal?parseFloat(ctrlVal) : 0;
      let totalSum = (balance.credit_settle + ctrlVal)
      if(totalSum>balance.credit_amount){
        return this.currencyPipe.transform(balance.credit_balance);
      }else{
        return this.currencyPipe.transform(balance.credit_amount - totalSum);
      }
    }
    return 
  }
  savePreviousBalance(index){
    this.formSubmitted[index] = true;
    if(this.debitCreditControlsArr.at(index).status == 'VALID'){
      let payload = {
        id: this.patientPreviousBalanceList[index]['id'],
        debit_amount: this.patientPreviousBalanceList[index]['debit_amount'],
        credit_amount: this.patientPreviousBalanceList[index]['credit_amount'],
        credit_settle: this.debitCreditControlsArr.at(index).get('credit_settle').value? this.debitCreditControlsArr.at(index).get('credit_settle').value : 0,
        debit_settle: this.debitCreditControlsArr.at(index).get('debit_settle').value?this.debitCreditControlsArr.at(index).get('debit_settle').value : 0,
        is_active: true
      }
      this.shareData.showHideLoader('show');
      this.settingService.savePreviousBalanceData(payload).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          this.modal.close();
          this.toasterService.success("Patient balances updated successfully.");
        } else {
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      })
    }
  }
}

