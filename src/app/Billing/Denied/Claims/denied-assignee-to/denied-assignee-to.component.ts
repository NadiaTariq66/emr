import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { BillingService } from 'src/app/Billing/billing.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-denied-assignee-to',
  templateUrl: './denied-assignee-to.component.html',
  styleUrls: ['./denied-assignee-to.component.css']
})
export class DeniedAssigneeToComponent implements OnInit {

  @Input('charge_procedure_ids') charge_procedure_ids = '';
  @Output('assigned_saved') assigned_saved = new EventEmitter<any>();
  formSubmitted : boolean = false;
  showInputLoader : boolean = false;
  deniedForm = this.fb.group({
    id : ['',[]],
    assigned_user : ['',[Validators.required]],
    assigned_user_ctr : ['',[Validators.required]],
    notes : [''],
    billing_charge_procedure_ids: [''],
  });

  get form(){
    return this.deniedForm.controls;
  }

  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private billingService : BillingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
  ) { }

  ngOnInit() {

    this.form.billing_charge_procedure_ids.setValue(this.charge_procedure_ids);

  }

  SaveNotes()
  {
    this.formSubmitted=true;
    if(this.deniedForm.valid)
    {
        this.formSubmitted = false;
        var noteObj = Object.assign({},this.deniedForm.getRawValue());
        if(noteObj){
          delete noteObj['assigned_user_ctr'];
        }
        this.shareData.showHideLoader('show');
        this.billingService.saveUserAndFollowupNotes([noteObj]).subscribe(res => {
        var response = res['response'];
        this.shareData.showHideLoader('hide');
        if (response.code == 0) {
          if (response.data) {
            this.toasterService.success(response.msg);
            this.assigned_saved.emit(true);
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

  selectedUser(event){

    this.deniedForm.get('assigned_user').setValue(event.id);
    
  }

}
