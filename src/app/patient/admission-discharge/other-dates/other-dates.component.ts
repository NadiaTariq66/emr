import { Component, OnInit } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbDateParserFormatter } from "@ng-bootstrap/ng-bootstrap";
import { ToastrService } from "ngx-toastr";
import {
  CommonService,
  PatientService,
  SettingService,
  ShareDataService,
} from "src/app/shared";
import { convertDate } from "src/app/shared/common/common-lib";

@Component({
  selector: "app-other-dates",
  templateUrl: "./other-dates.component.html",
  styleUrls: ["./other-dates.component.css"],
})
export class OtherDatesComponent implements OnInit {
  accidentTypeList = [];
  stateList = [];
  paramSubscription;
  pid: string;
  otherDateFormSubmitted: boolean = false;
  constructor(
    private fb: FormBuilder,
    private toasterService: ToastrService,
    private router: Router,
    private shareData: ShareDataService,
    private dateParser: NgbDateParserFormatter,
    private patientService: PatientService,
    private settingService: SettingService,
    private commonService: CommonService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.pid = localStorage.getItem("pid");
    this.getAccidentTypeUtilities();
    this.getStateUtilities();
    if(this.pid){
      this.getOtherDatesForm();
    }
  }
  ngOnDestroy() {
    if (this.paramSubscription) {
      this.paramSubscription.unsubscribe();
    }
  }

  otherDatesForm = this.fb.group({
    id: ["", []],
    pid: ["", []],
    accident_date: [null, []],
    accident_state: [null, []],
    accident_type: ["", []],
    current_illness_onset: [null, []],
    hearing_vision_prescription: [null, []],
    initial_treatment: [null, []],
    last_menstrual_period: [null, []],
    last_seen: [null, []],
    last_xray: [null, []],
    is_active: [false, []],
  });
  get dateForm() {
    return this.otherDatesForm.controls;
  }
  beforesaveAdmission(obj) {
    obj.pid = this.pid;
    for (let key in obj) {
      if (
        key != "accident_state" &&
        key != "accident_type" &&
        key != "is_active" &&
        key != "pid" &&
        key != "id"
      ) {
        if (obj[key]) {
          obj[key] = this.dateParser.format(obj[key]);
          obj[key] = convertDate(obj[key]);
        }
      }
    }
  }
  saveOtherDates() {
    this.otherDateFormSubmitted = true;
    if (this.otherDatesForm.valid) {
      var otherDateObj = Object.assign({}, this.otherDatesForm.getRawValue());
      this.beforesaveAdmission(otherDateObj);
      this.shareData.showHideLoader("show");
      this.patientService.savePatientOtherDates(otherDateObj).subscribe(
        (res) => {
          var response = res["response"];
          if (response.code == 0) {
            this.shareData.showHideLoader("hide");
            this.toasterService.success("Data Saved Successfully");
            this.otherDatesForm.get('id').setValue(response.data.PatientOtherDates['id'])
          } else {
            this.shareData.showHideLoader("hide");
            this.toasterService.error(response.msg);
          }
        },
        (err) => {
          this.shareData.showHideLoader("hide");
          this.toasterService.error(err.message);
        }
      );
    }
  }
  getStateUtilities() {
    var paramObj = { params: { cache: true } };
    this.commonService.getStateList(paramObj).subscribe(
      (res) => {
        var response = res["response"];
        if (response.code == 0) {
          this.stateList = response.data;
        } else {
          this.toasterService.error(response.msg);
        }
      },
      (err) => {
        this.toasterService.error(err.message);
      }
    );
  }
  getAccidentTypeUtilities() {
    var paramObj = { params: { cache: true } };
    this.settingService.getAccidentTypeUtilities(paramObj).subscribe(
      (res) => {
        var response = res["response"];
        if (response.code == 0) {
          this.accidentTypeList = response.data;
        } else {
          this.toasterService.error(response.msg);
        }
      },
      (err) => {
        this.toasterService.error(err.message);
      }
    );
  }
  getToday() {
    return this.shareData.getToday();
  }
  getOtherDatesForm(){
    var paramObj = { params: { pid:this.pid } };
    this.patientService.getPatientOtherDates(paramObj).subscribe(
      (res) => {
        var response = res["response"];
        if (response.code == 0) {
          console.log(response.data);
          let data=response.data.length>0?response.data[0]:'';
           if(data!=''){
             for (let key in data.PatientOtherDates) {
              if ( key != "accident_state" &&
                  key != "accident_type" &&
                  key != "is_active" &&
                  key != "pid" &&
                  key != "id" &&
                  key != "created" &&
                  key != "created_by" &&
                  key != "updated" &&
                  key != "updated_by" &&
                  key != "practice_id") {
                  data.PatientOtherDates[key] = this.shareData.convertDate(data.PatientOtherDates[key]);
                  data.PatientOtherDates[key] = this.dateParser.parse(data.PatientOtherDates[key]);
              } else {
                  data.PatientOtherDates[key] = data.PatientOtherDates[key];
              }
           }
           this.otherDatesForm.patchValue(data.PatientOtherDates);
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
}
