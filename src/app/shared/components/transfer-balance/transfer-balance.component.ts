import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { FormBuilder, Validators, FormArray } from "@angular/forms";
import { SettingService, ShareDataService, api_params } from "src/app/shared";
import { ToastrService } from "ngx-toastr";
@Component({
  selector: "app-transfer-balance",
  templateUrl: "./transfer-balance.component.html",
  styleUrls: ["./transfer-balance.component.css"],
})
export class TransferBalanceComponent implements OnInit {
  @Input() balance: any;
  @Input() advance_id: number;
  @Input() patient_id: number;
  @Output('transferPayment') transferPayment = new EventEmitter();
  loader = false;
  patientData: any;
  formSubmitted: boolean = false;
  constructor(
    private modalService: NgbModal,
    private toasterService: ToastrService,
    private fb: FormBuilder,
    private shareData: ShareDataService,
    private settingService: SettingService,
    private toastr: ToastrService
  ) {}
  transferBalanceForm = this.fb.group({
    family_pid: ["", [Validators.required]],
    balance: ["", []],
    comments: ["", []],
  });
  ngOnInit() {
    this.transferBalanceForm.get("balance").setValue(this.balance);
  }
  get form() {
    return this.transferBalanceForm.controls;
  }
  modal=null;
 
  openTransferBalancePopup(transferBalancePopup) {
    if(this.balance<=0){
      this.toasterService.error("Balance must be greater the zero.");
    }else{
      this.modal= this.modalService.open(transferBalancePopup, {
        ariaLabelledBy: "modal-basic-title",
        backdrop: "static",
        keyboard: false,
        windowClass: "md-modal-window",
        size: "lg",
      });
      this.setTransferBalanceValidator();
      this.getFamilyList();
    }
   
  }
  transferBalance() {
    this.formSubmitted = true;
    if (!this.transferBalanceForm.valid) {
      return;
    } else {
      let object = {
        family_pid: this.transferBalanceForm.get("family_pid").value,
        advance_id: this.advance_id,
        balance: this.transferBalanceForm.get("balance").value,
        comments: this.transferBalanceForm.get("comments").value,
      };
      this.shareData.showHideLoader("show");
      this.settingService.transferFamilyAdvancePayment(object).subscribe(
        (res) => {
          var response = res["response"];
          this.shareData.showHideLoader("hide");
          if (response.code == 0) {
            this.transferPayment.emit(true);
            this.modal.close('Carry Forward Successfully')
            this.toasterService.success("Carry Forward Successfully");
          } else {
            this.toasterService.error(response.msg);
          }
        },
        (err) => {
          this.toasterService.error(err.message);
          this.shareData.showHideLoader("hide");
        }
      );
    }
  }
  setTransferBalanceValidator() {
    this.transferBalanceForm
      .get("balance")
      .setValidators([Validators.min(0.01), Validators.max(this.balance)]);
    this.transferBalanceForm.get("balance").updateValueAndValidity();
  }
  getFamilyList() {
    var paramsObj = { params: { pid: this.patient_id } };
    this.loader = true;
    this.settingService.getFamilyList(paramsObj).subscribe(
      (res) => {
        this.loader=false;
        var response = res["response"];
        if (response.code == 0) {
          this.patientData = response["data"];
        } else {
          this.toastr.error(response.msg);
        }
      },
      (err) => {
        this.loader=false;
        this.toastr.error(err.message);
      }
    );
  }
}
