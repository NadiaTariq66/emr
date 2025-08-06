import { Component, OnInit } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import {
  api_params,
  SettingService,
  ShareDataService,
} from "src/app/shared";
import { ToastrService } from "ngx-toastr";
import { environment } from "src/environments/environment";
@Component({
  selector: "app-patient-invoice-setting",
  templateUrl: "./patient-invoice-setting.component.html",
  styleUrls: ["./patient-invoice-setting.component.css"],
})
export class PatientInvoiceSettingComponent implements OnInit {

  formSubmitted: boolean = false;
  color = "#14BD7D";
  current_practice_id = "";
  token = localStorage.getItem("access_token");
  tzOffset = String(new Date().getTimezoneOffset());
  imageBaseUrl =
    this.shareData.getOrganizationBaseURL() +
    api_params.READ_ATTACHMENT_URL +
    "?token=" +
    this.token +
    "&tz=" +
    this.tzOffset;
  constructor(
    private fb: FormBuilder,
    private settingService: SettingService,
    private toasterService: ToastrService,
    private shareData: ShareDataService,
  ) {}

  ngOnInit() {
    this.current_practice_id = localStorage.getItem("current_practice_id");
    this.getPracticeInvoiceSettings();
  }
  ngOnDestroy() {}
  invoiceSettingForm = this.fb.group({
    id: ["", []],
    active: [false, []],
  });
  get form() {
    return this.invoiceSettingForm.controls;
  }
  getPracticeInvoiceSettings() {
    var paramObj = { params: { practice_id: this.current_practice_id } };

    this.settingService.getInvoiceLogoSettings(paramObj).subscribe(
      (res) => {
        var response = res["response"];

        if (response.code == 0) {
          if (response.data && response.data.InvoiceLogo) {
            this.invoiceSettingForm
              .get("id")
              .setValue(response.data.InvoiceLogo.id);
            this.invoiceSettingForm
              .get("active")
              .setValue(response.data.InvoiceLogo.active == "1" ? true : false);
            this.selectedFile = response.data.InvoiceLogo.logo;
            this.imageAttachment = `${this.imageBaseUrl}&uuid=${response.data.InvoiceLogo.logo}`;
            this.color = response.data.InvoiceLogo.color;
            this.toasterService.success(response.msg);
          }
        } else {
          this.toasterService.error(response.msg);
        }
      },
      (err) => {
        this.toasterService.error(err.message);
      }
    );
  }
  beforesaveInvoiceSettingForm(obj) {}
  saveInvoiceSettingForm() {
    this.formSubmitted = true;
    var logo = new FormData();
    logo.append("logo", this.selectedFile);
    logo.append("color", this.color);
    logo.append("id", this.invoiceSettingForm.get("id").value);
    logo.append("active", this.invoiceSettingForm.get("active").value==true?'1':'0');
    this.shareData.showHideLoader("show");
    this.settingService.saveInvoiceLogoSettings(logo).subscribe(
      (res) => {
        var response = res["response"];
        this.shareData.showHideLoader("hide");
        if (response.code == 0) {
          if (response.data) {
            this.imageAttachment = "";
            this.imageAttachment = `${this.imageBaseUrl}&uuid=${response.data.InvoiceLogo.logo}`;
            this.color = response.data.InvoiceLogo.color;
            this.toasterService.success(response.msg);
          }
        } else if (response.code == -1) {
          this.toasterService.error(response.msg);
        }
      },
      (err) => {
        this.shareData.showHideLoader("hide");
        this.toasterService.error(err.message);
      }
    );
  }
  closeDiagnosis() {}
  imageAttachment: string = "";
  selectedFile: any;
  changeInvoiceLogo(evt) {
    if (evt.target.files && evt.target.files[0]) {
      var fileObj = evt.target.files[0];
      var file_type = fileObj.type;
      if (
        file_type != "image/jpeg" &&
        file_type != "image/jpg" &&
        file_type != "image/bmp" &&
        file_type != "image/gif" &&
        file_type != "image/png"
      ) {
        console.log("Invalid File:", file_type);
        this.toasterService.error("File format is not valid");
        return false;
      }
      var data = { file: fileObj, file_type: file_type };
      this.selectedFile = data.file;
      var reader = new FileReader();
      reader.onload = (file: any) => {
        this.imageAttachment = file.target.result;
      };
      reader.readAsDataURL(evt.target.files[0]);
    }
  }
}
