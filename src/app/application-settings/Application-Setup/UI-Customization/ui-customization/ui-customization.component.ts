import { Component, OnInit, Renderer2 } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ThemeService } from 'src/app/shared/services/theme.service';

@Component({
  selector: 'app-ui-customization',
  templateUrl: './ui-customization.component.html',
  styleUrls: ['./ui-customization.component.css']
})
export class UiCustomizationComponent implements OnInit {

  formSubmitted: boolean = false;
    current_practice_id = "";
    providersList = [];
    input_font_color="#333";
    form_label_font_color="#212529";
    placeholder_font_color="#aaa";
    table_font_color="#212529";
    sidebar_font_color="#979797";
    default_theme_settings = true;
    constructor( private fb: FormBuilder,
      private settingService: SettingService,
      private toasterService: ToastrService,
      private shareData: ShareDataService,
      private renderer: Renderer2,
      private themeService: ThemeService) { }
  
    ngOnInit() {
      this.current_practice_id = localStorage.getItem("current_practice_id");
      this.getUiCustomizationSetting();
    }
    uiSettingForm = this.fb.group({
      id: ["", []],
      form_label_font_weight: ['500', []],
      placeholder_font_weight : ['400',[]],
      input_font_weight : ['400',[]],
      table_font_weight : ['300',[]],
    });
    get form() {
      return this.uiSettingForm.controls;
    }
    getUiCustomizationSetting() {
      var paramObj = { params: { practice_id: this.current_practice_id } };
      this.shareData.showHideLoader('show');
      this.settingService.getUiCustomizationSettings(paramObj).subscribe(
        (res) => {
          this.shareData.showHideLoader('hide');
          var response = res["response"];
          if (response.data && !Array.isArray(response.data) && Object.keys(response.data).length > 0) {
            this.bindFormValues(response.data)
            if(!response.data.default_theme_settings){
              this.renderer.addClass(document.body, 'ui-client-theme');
              this.themeService.injectClientThemeVariables(response.data);
            }else{
              this.renderer.removeClass(document.body, 'ui-client-theme');
            }
          } else {
            this.renderer.removeClass(document.body, 'ui-client-theme');
          }
        },
        (err) => {
          this.toasterService.error(err.message);
        }
      );
    }
    beforeSaveSettings(obj){
       obj['practice_id'] = this.current_practice_id;
       obj['form_label_font_color'] = this.form_label_font_color;
       obj['placeholder_font_color'] = this.placeholder_font_color;
       obj['input_font_color'] = this.input_font_color;
       obj['table_font_color'] = this.table_font_color;
       obj['sidebar_font_color'] = this.sidebar_font_color;
       obj['default_theme_settings'] = this.default_theme_settings;
    }
    saveUiCustomizationForm(){
      this.formSubmitted = true;
      if(this.uiSettingForm.valid){
        var uiSettingObj = Object.assign({},this.uiSettingForm.getRawValue());
        this.beforeSaveSettings(uiSettingObj);
        this.shareData.showHideLoader('show');
        this.settingService.saveUiCustomizationSettings(uiSettingObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            var data = response.data;
            if(data && data.AdminUserApplicationSetting){
              this.uiSettingForm.get('id').setValue(data.AdminUserApplicationSetting.id);
              if(!data.AdminUserApplicationSetting.default_theme_settings){
                this.renderer.addClass(document.body, 'ui-client-theme');
                this.themeService.injectClientThemeVariables(data.AdminUserApplicationSetting);
              }else{
                this.renderer.removeClass(document.body, 'ui-client-theme');
              }
              this.toasterService.success(response.msg);
            }
          }else{
            this.renderer.removeClass(document.body, 'ui-client-theme');
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
  
        });
      }
    }

    bindFormValues(data:any){
      this.uiSettingForm.patchValue(data);
      this.default_theme_settings = (!data['default_theme_settings'] || data['default_theme_settings']==false)?false:true;
      this.input_font_color=data['input_font_color']?data['input_font_color']:'#333';
      this.form_label_font_color=data['form_label_font_color']?data['form_label_font_color']:'#212529';
      this.placeholder_font_color=data['placeholder_font_color']?data['placeholder_font_color']:'#aaa';
      this.table_font_color=data['table_font_color']?data['table_font_color']:"#212529";
      this.sidebar_font_color=data['sidebar_font_color']?data['sidebar_font_color']:"#979797";
    }
    changeDefaultSetting(){
      if(this.default_theme_settings){
        this.saveUiCustomizationForm();
      }
    }
}
