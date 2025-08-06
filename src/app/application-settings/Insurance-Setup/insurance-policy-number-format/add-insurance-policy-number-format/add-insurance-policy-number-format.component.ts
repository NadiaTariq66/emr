import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService, api_params } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { FormatCodeMask, alphaNumericSpaceMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-insurance-policy-number-format',
  templateUrl: './add-insurance-policy-number-format.component.html',
  styleUrls: ['./add-insurance-policy-number-format.component.css']
})
export class AddInsurancePolicyNumberFormatComponent implements OnInit {

  formSubmitted: boolean = false;
  modeParamSubscription;
  insurancePolicyFormatID;
  alphaNumericPatterns = alphaNumericSpaceMask();
  listSettingFlag = false;
  formatPatterns = FormatCodeMask();

  constructor(
    private fb: FormBuilder,
    private settingService: SettingService,
    private toasterService: ToastrService,
    private router: Router,
    private route: ActivatedRoute,
    private shareData: ShareDataService,

  ) { }

  ngOnInit() {

    this.modeParamSubscription = this.route.queryParamMap.subscribe(p => {

      this.insurancePolicyFormatID = p.get('id')
      if (this.insurancePolicyFormatID && this.insurancePolicyFormatID != null && this.insurancePolicyFormatID != '') {
        this.getInsurancePolicyIDFormatData(this.insurancePolicyFormatID);
      }
    })
  }
  ngOnDestroy() {
    if (this.modeParamSubscription) {
      this.modeParamSubscription.unsubscribe();
    }

    if (!this.listSettingFlag) {
      this.shareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  insurancePolicyIDFormatForm = this.fb.group({
    id: ['', []],
    name: ['', [Validators.required, NoWhitespaceValidator()]],
    format: ['', [Validators.required, Validators.maxLength(20),]],
    is_active: [true, []],
  });


  get form() {
    return this.insurancePolicyIDFormatForm.controls;
  }

  saveInsurancePolicyIDFormat() {
    this.formSubmitted = true;
    if (this.insurancePolicyIDFormatForm.valid) {
      var insurancePolicyIDFormatObj = Object.assign({}, this.insurancePolicyIDFormatForm.getRawValue());
      this.shareData.showHideLoader('show');
      this.settingService.saveInsurancePolicyIDFormat(insurancePolicyIDFormatObj).subscribe(res => {
        var response = res['response'];
        if (response.code == 0) {
          this.shareData.resetServiceCache(api_params.GET_MODIFIER_LOOKUP_URL, true);
          this.shareData.showHideLoader('hide');
          this.closeInsurancePolicyIDFormat();
          this.toasterService.success(response.msg);
        } else {
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      }, err => {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }

  }
  closeInsurancePolicyIDFormat() {
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data ? data : {};
    listSetting['id'] = this.insurancePolicyFormatID;
    this.shareData.setLocalData('list-setting', listSetting);
    this.router.navigate(['setting/insurance-setup/insurance-policy-id-format']);
  }
  getInsurancePolicyIDFormatData(id) {
    var paramObj = {
      params: {
        id: id,
        detail: '1'
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getInsurancePolicyIDFormatListing(paramObj).subscribe(res => {
      var response = res['response'];
      if (response.code == 0) {
        if (response.data) {
          var data = response.data.filter(obj => obj.id == this.insurancePolicyFormatID)[0];
          this.insurancePolicyIDFormatForm.patchValue(data);
        }
        this.shareData.showHideLoader('hide');
      } else {
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);

      }
    }, err => {
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

}
