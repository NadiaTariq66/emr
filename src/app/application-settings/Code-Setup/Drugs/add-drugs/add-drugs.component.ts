import { Component, OnInit, ViewChild, OnDestroy, Input, EventEmitter, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbDateParserFormatter, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Drugs } from 'src/app/shared/models/Drugs/Drugs';
import { Observable, merge, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs/operators';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { alphaNumericMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-drugs',
  templateUrl: './add-drugs.component.html',
  styleUrls: ['./add-drugs.component.css']
})
export class AddDrugsComponent implements OnInit,OnDestroy {

  @Input ('popupSettings') popupSettings:any = null;
  @Input ('view') view:string = 'template';
  @Output('drugUpdated') drugUpdated = new EventEmitter<any>();

  formSubmitted : boolean = false;
  modeParamSubscription;
  drugsID;
  routesList = [];
  alphaNumericPatterns = alphaNumericMask();
  @ViewChild('routeLookup') routeLookup: NgbTypeahead;
  routeLookupFocus$ = new Subject<string>();
  routeLookupClick$ = new Subject<string>();
  listSettingFlag = false;
  constructor(
    private fb : FormBuilder,
    private settingService : SettingService,
    private toasterService : ToastrService,
    private router : Router,
    private route : ActivatedRoute,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter 

  ) { }

  ngOnInit() {
    
    this.getRoutesListing();
    var drugsObj = new Drugs();
    this.drugsForm.patchValue(drugsObj);

    if(this.popupSettings){
      this.drugsID = this.popupSettings.id;
      this.view = 'popup';
      if(this.drugsID){
        this.getDrugsData(this.drugsID);
      }
    }else{
      this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
     
        this.drugsID = p.get('id');
        if(this.drugsID){
          this.getDrugsData(this.drugsID);
        }
      });

    }
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.shareData.clearLocalData('list-setting');
      this.shareData.clearLocalData('drugs-list-setting');
      this.listSettingFlag = false;
    }
  }
  drugsForm = this.fb.group({
    id : ['' , []],
    ndc_code : ['' , [Validators.required,Validators.maxLength(11),NoWhitespaceValidator()]],
    proprietary_name : ['' , [Validators.required,NoWhitespaceValidator()]],
    generic_name : ['' , [Validators.required,NoWhitespaceValidator()]],
    package_description : ['' , [Validators.required,NoWhitespaceValidator()]],
    effective_end_date : ['' , []],
    effective_start_date : ['' , [Validators.required]],
    dosage_form : ['' , []],
    route_id : ['' , []],
    route : ['' , []],
    is_active : ['' , []],
    
  })
  get form(){
    return this.drugsForm.controls;
  }
  beforeSaveDrugs(obj){
    if(obj.effective_start_date){
      obj.effective_start_date = this.dateParser.format(obj.effective_start_date);
      obj.effective_start_date = convertDate(obj.effective_start_date);
    }else{
      obj.effective_start_date = "";
    }
    if(obj.effective_end_date){
      obj.effective_end_date = this.dateParser.format(obj.effective_end_date);
      obj.effective_end_date = convertDate(obj.effective_end_date);
    }else{
      obj.effective_end_date = "";
    }
    if(obj.is_active==true){
      obj.is_active = "true"
    }else if(obj.is_active==false){
      obj.is_active = "false"

    }
    if(obj.route.option_id){
      obj.route_id = obj.route.option_id;
    }
  }
  saveDrugs(){
    this.formSubmitted = true;
    if(this.drugsForm.valid){
      var drugsObj = Object.assign({},this.drugsForm.value);
      this.beforeSaveDrugs(drugsObj);
      this.shareData.showHideLoader('show');
      this.settingService.saveDrugs(drugsObj).subscribe(res=>{
        var response = res['response'];
        if(response.code==0){
          this.shareData.showHideLoader('hide');
          // this.router.navigate(['setting/code-setup/drugs']);
          if(this.view == 'popup'){
            this.drugUpdated.emit(response.data);
          }else if(this.view=='template'){
            this.closeDrugs();
          }

          this.toasterService.success(response.msg);
        }else{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);

      });
    }
    console.log('Diagnosis Form:',this.drugsForm.value);
  }
  closeDrugs(){
    this.listSettingFlag = true;
    var data = this.shareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.drugsID
    this.shareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['setting/code-setup/drugs']);
  }
  getDrugsData(id){
    var paramObj = {
      params : {
        id : id
      }
    }
    this.shareData.showHideLoader('show');
    this.settingService.getDrugsListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        if(response.data){
          var data = response.data[0];
          var drugs = new Drugs();
          this.drugsForm.patchValue(drugs);
          var newDrugs = new Drugs(
            data.created,
            data.created_by,
            data.dosage_form,
            data.effective_end_date,
            data.effective_start_date,
            data.generic_name,
            data.id,
            data.is_active,
            data.ndc_code,
            data.package_description,
            data.proprietary_name,
            data.route,
            data.route_id,
            data.updated,
            data.updated_by,
          );
           this.drugsForm.patchValue(newDrugs);
           if(newDrugs.effective_end_date == "0000-00-00"){
            newDrugs.effective_end_date = null;
           }
           if(newDrugs.effective_start_date == "0000-00-00"){
            newDrugs.effective_start_date = null;


          }
          this.form.effective_end_date.patchValue(this.dateParser.parse(newDrugs.effective_end_date));
          this.form.effective_start_date.patchValue(this.dateParser.parse(newDrugs.effective_start_date));

        }
      
        this.shareData.showHideLoader('hide');


      }else{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }
  getRoutesListing(){
    var paramObj = {params : {cache : true}};
    this.settingService.getRoutesListing(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.routesList = response.data;
      }else{
      this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }
  clearLookupSearch(form , ctrlName , ctrl){
    // form.get(ctrlName).setValue('');
    // form.get(ctrl).setValue('');
    form.controls[ctrlName].setValue('');
    if(form.controls[ctrl] && form.controls[ctrl].value){
     form.controls[ctrl].setValue('');

    }
  }
  clearLookup(val,instanceRef,controlName,ctrlName){
      
    setTimeout(() => {
      var value = this.drugsForm.controls[controlName].value;
      if(typeof(value)=='object'){
    
      }else if((typeof value=='string'||typeof value=='undefined') && this.drugsForm.controls[controlName].dirty){
        
        instanceRef.dismissPopup();
        this.drugsForm.controls[controlName].setValue('');
        if(this.drugsForm.controls[ctrlName] && this.drugsForm.controls[ctrlName].value){
          this.drugsForm.controls[ctrlName].setValue('');

        }
      }
    }, 200); 
  }
  formatter = (x) =>{
    console.log('Format:x:',x);
    if(x){
      if(x.title){
        return x.title;
      }else{
        return x;
      }
      
    }
  } 
  routeLookupSearch = (text$: Observable<string>) => {
    const debouncedText$ = text$.pipe(debounceTime(200), distinctUntilChanged());
    const clicksWithClosedPopup$ = this.routeLookupClick$.pipe(filter(() => !this.routeLookup.isPopupOpen()));
    const inputFocus$ = this.routeLookupFocus$;

    return merge(debouncedText$, inputFocus$, clicksWithClosedPopup$).pipe(
      map(term => (term === '' ? this.routesList
        : this.routesList.filter(v =>v.title.toLowerCase().indexOf(term.toLowerCase()) > -1)).slice(0, 10))
    );
  }
}
