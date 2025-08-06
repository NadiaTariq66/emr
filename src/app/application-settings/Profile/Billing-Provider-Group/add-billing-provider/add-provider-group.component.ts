import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, ViewChild, TemplateRef } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Router, ActivatedRoute } from '@angular/router';
import { 
  SettingService, 
  ShareDataService,
  npiValidator,
  NoWhitespaceValidator 
} from '../../../../shared';
import { forkJoin } from 'rxjs';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ClaimScrubberService } from 'src/app/shared/services/scrubber/claim-scrubber.service';
import { convertDate } from 'src/app/shared/common/common-lib';
import { PRACTICEIDs } from 'src/app/shared/enums/PracticeIDs';

@Component({
  selector: 'app-billing-provider',
  templateUrl: './add-provider-group.component.html',
  styleUrls: ['./add-provider-group.component.css']
})
export class AddProviderGroupComponent implements OnInit,OnDestroy {
  providerGroupForm:FormGroup;
  routeParamSub:any;
  provider_type:any = 'billing';
  @Input('popupSettings') popupSettings:any = {view:'template'};
  @Input('InputFields') InputFields = [];
  @Output('providerUpdated') providerUpdated = new EventEmitter<any>();
  associated:any = {
    types:['provider_ids','plan_ids','location_ids'],
    location_ids:{filter:new FormControl(''),alias:'location_id',selected:[]},
    plan_ids:{filter:new FormControl(''),alias:'insurance_plan_id',selected:[]},
    provider_ids:{filter:new FormControl(''),alias:'provider_id',selected:[]},
    existingCombinations: [],
    selectedCombination:{},
    duplicate:{},
    duplicateFound:false
  };
  plan:any = [];
  formData:any = {
    mode:'Add',
    groupID:null
  };
  plan_pages=0;
  plan_limit=20;
  spTitle:any = '';
  formSubmitted:boolean = false;
  listSettingFlag = false;
  originalVal = {};
  is_loaded=false;
  loading_interval;
  current_practice = "";
  @ViewChild('checkMIPSAlertPopup') checkMIPSAlertPopupRef : TemplateRef<any>;
  constructor(
    private fb:FormBuilder,
    public ShareData: ShareDataService,
    public SettingService:SettingService,
    public toastr:ToastrService,
    public router: Router,
    public route: ActivatedRoute,
    private modalService : NgbModal,
    private claimScrubberService : ClaimScrubberService,
    private dateParser : NgbDateParserFormatter 
  ) { }

  ngOnInit() {
    this.current_practice = localStorage.getItem("current_practice_id");
    if(this.popupSettings && this.popupSettings['view'] == 'popup'){
      if (this.popupSettings && this.popupSettings.user) {
        this.formData.mode = 'Edit';
        this.formData.groupID = this.popupSettings.user;
      }
    }else{
      this.routeParamSub = this.route.queryParams.subscribe(params=>{
        if(params.id){
          this.formData.mode = 'Edit';
          this.formData.groupID = params.id;
  
          //This function cannot be called here because it depends upon 
          //fetch associated item's function untill respone is returned from
          //fetchassociated item's
          // this.fetchProviderGroupDetail();
          // this.clearSelfCombination();
        }
      });
    }
   
    // debugger

    if(this.popupSettings.view == 'popup')
    {
      this.provider_type = this.popupSettings.type;
    }
    else
    {
      if(this.router.url.indexOf('billing') > -1){
        this.provider_type = 'billing';
      }else{
        this.provider_type = 'payto';
      }
    }

      var $this = this;
      this.loading_interval =  setInterval(function(){

          if($this.is_loaded){
            $this.ShareData.showHideLoader('hide');
            clearInterval($this.loading_interval);
          } 
          else
            $this.ShareData.showHideLoader('show');

        },1000);
   
    if(this.current_practice == '111' || this.current_practice == '1237'){
      this.getAcoStateConfigurationList();
    }
    this.createAssociativeAliases();
    this.fetchFormData();
    this.fetchAssociatedItems();
    // this.fetchAssociatedCombinations();
    this.prepareForm();
  }
 
  createAssociativeAliases(){
    let aliases : Array<any> = [];
    for(let index in this.associated.types){
      let type = this.associated.types[index];
      let alias = this.associated[type].alias;
      aliases[alias] = type;
    }
    this.associated['associativeAlias'] = aliases;
  }
  ngOnDestroy() {
    if(this.routeParamSub){
      this.routeParamSub.unsubscribe();
    }
    if(!this.listSettingFlag){
      this.ShareData.clearLocalData('list-setting');
      this.listSettingFlag = false;
    }
  }
  prepareForm(){
    this.providerGroupForm = this.fb.group({
      name:['',Validators.required],
      npi:['',[Validators.required, npiValidator]],
      tax_id:['',[Validators.required,Validators.pattern('^[0-9]{9}$')]],
      address1:['',Validators.required],
      address2:[''],
      provider_group_type:[this.provider_type],
      city:['',Validators.required],
      state:['',Validators.required],
      zip:['',Validators.required],
      specialty_id:[''],
      is_active:[true,Validators.required],
      location_ids:['',Validators.required],
      provider_ids:['',Validators.required],
      plan_ids:[''],
      checkAllLocation: [''],
      ignore_group_combination :[false,[]],
      aco_state_configuration_id :[null,[]],
      effective_end_date : [null , []],
      effective_start_date : [null , []],
    })
  }
  get form(){
    return this.providerGroupForm.controls;
    
  }
  fetchProviderGroupDetail(){
    let queryParams = {
      id:this.formData.groupID,
      provider_group_type: this.provider_type
    }
    this.SettingService.listProviderGroups({params:queryParams}).subscribe(res => {
      let response = res['response'];
      console.log("res: provider detail listing", response);

      if(response.code == 0){
        let group = this.checkInactiveItems(response.data.provider_group);
        this.spTitle = group.specialty_name;
        this.providerGroupForm.patchValue(group);
        if(!this.providerGroupForm.contains('id')){
          this.providerGroupForm.addControl('id',new FormControl(group.id));
        }
      }
    })
  }
  
  planScrolled(event)
  {
    this.fetchPlans(event.page);
    //console.log('event:' + event);
  }

  selectAllAssociate(event,selectAllType){
    // debugger
    // this.providerGroupForm.controls[selectAllType].setValue('');
      // let associateIDArr = [];
      this.ShareData.showHideLoader('show');
      var $this = this;
      setTimeout(function(){
        let item,filter,id,name;
        filter = $this.associated[selectAllType].filter.value.toLowerCase();
        for(let index in $this.associated[selectAllType].list){
          item = $this.associated[selectAllType].list[index];
          if(item.User){
            name = item.User.name.toLowerCase();
            id = item.User.id;
          }else{
            name = item.name.toLowerCase();
            id = item.id;
          }
          if(filter && filter != '' && 
            name.indexOf(filter) == -1
            ){
            continue;
          }
          $this.toggleOption(event,id, selectAllType);
          // provider.User.name.toLowerCase().indexOf(associated.provider_ids.filter.value.toLowerCase()) == -1
          // var id="";
          // if(associate["User"]){
          //   id = associate["User"].id 
          // }else{
          //   id = associate.id 
          // }
          // associateIDArr.push(id);
          // this.providerGroupForm.controls[selectAllType].setValue(associateIDArr);
        }
        $this.ShareData.showHideLoader('hide');
      },100)
     
  }
  assembleCombination(type,list){
    console.log('type:',type,'list:',list);
    this.associated[type].selected = list;
    let alias = this.associated[type].alias;
    this.associated.selectedCombination[alias] = list.join(',');
  }
  checkInactiveItems(data){
    console.log('check:',data);
    // let associatedTypes = ['provider_ids','plan_ids','location_ids'];
    let list:any = [];
    let index:any = null;
    // console.log('data ---',data,'types',this.associated.types);
    this.associated.types.forEach(type => {

      list = data[type];
      list.forEach((item,key) => {
        list = data[type];

        if(!this.associated[type].list){
          this.associated[type].list = [];
        }
        index = this.associated[type].list.findIndex(
          function(element,index,array){
            // console.log("item ----",item,'key',key);
            if(element.User){
              return element.User.id == item;
            }else{
              return element.id == item;
            }
          }
        );
        // console.log("key ---",key);
        //!= this.associated.types[1] this check ignore to slice all selected items of plan_ids because when it 
        // checks there might be no plans not exists in list because now plans are loaded on demand
        if(index == -1 && type != this.associated.types[1]){
          list.splice(key,1);
        }
      });
      // console.log("list ---------",list);
      this.assembleCombination(type,list);
      data[type] = list;
    });
    return data;
  }
  fetchAssociatedCombinations(){
    let queryParams:any = {
      provider_group_type: this.provider_type
    }
    if(this.formData.groupID){
      queryParams.id = this.formData.groupID;
    }
    this.ShareData.showHideLoader('show');
    this.SettingService.fetchGroupAssociatedCombinations({params:queryParams}).subscribe(res => {
      this.ShareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.associated.existingCombinations = response.data;
      }
    });
  }
  fetchFormData(){
    this.ShareData.showHideLoader('show');
    this.SettingService.getStateList({params:{cache:true}}).subscribe(res => {
      this.ShareData.showHideLoader('hide');
      let response = res['response'];
      if(response.code == 0){
        this.formData.states = response.data;
      }
    });
  }

  fetchPlans(currPage = 1){
    var paramObj = {
      params : {
        role : '1',
        page : currPage,
        start : '0',
        limit : this.plan_limit,
        cache:false,
        ipms:true,
      }
    }
    this.SettingService.getPlanListing(paramObj).subscribe(res=>{
      var response = res['response'];
        if(response.code==0){
          this.plan_pages = Math.round(response['meta']['total'] / this.plan_limit)
          response.data.forEach(item => {

            if(!this.associated.plan_ids.list)
               this.associated.plan_ids.list = [];

            if(this.associated.plan_ids.list.indexOf(item)<0)
               this.associated.plan_ids.list.push(item);
          });

          console.log('count::'+this.associated.plan_ids.list.length);

        }else if(response.code==-1){
          this.toastr.error(response.msg);
        }
      },err=>{
        this.toastr.error(err.message);
      });
  }

  fetchAssociatedItems(){
    
      // // Search Plans
      // this.fetchPlans(1);
    

    let obsList : Array<any> = [];

    obsList.push(this.SettingService.insurancePlanLookup({params:{
      cache:false,
      ipms:true,
      plan_type:'all'
    }}));

    let locationListingParams:any = {
      cache: false,
      response: 'list'
    }
    obsList.push(this.SettingService.getLocationListing({params:locationListingParams}));
    let billingProviderParams = {
      cache: false,
      role : '1',
      provider_type:this.provider_type + ', rendering'
    }
    if(this.provider_type == 'billing'){
      billingProviderParams['all'] = true;
    }
    obsList.push(this.SettingService.getAllProviders(this.provider_type,{params:billingProviderParams}));
    if(this.formData.mode=='Edit' && this.formData.groupID){
      let queryParams = {
        id:this.formData.groupID,
        provider_group_type: this.provider_type
      }
      obsList.push(this.SettingService.listProviderGroups({params:queryParams}));
    }
    let self = this;
    forkJoin(obsList).subscribe(res=>{
      this.is_loaded = true;
      for(let index in res){
        var response = res[index]['response'];
        if(response.code==0){
          
          if(index==='0'){
            //For Plan Response
            this.associated.plan_ids.list = response.data;
          }
          else if(index=='1'){
            //For Location Response
            this.associated.location_ids.list = response.data;
          }else if(index=='2'){
            //For Provider Response
            this.associated.provider_ids.list = response.data;
          }else if(index=='3'){
            
            let group = this.checkInactiveItems(response.data.provider_group);
              this.spTitle = group.specialty_name;
              this.providerGroupForm.patchValue(group);
              let data = response.data;
              if(this.provider_type=='billing'){
                if(data.provider_group && data.provider_group.effective_end_date == "0000-00-00"){
                  data.provider_group.effective_end_date = null;
                }
                if(data.provider_group && data.provider_group.effective_start_date == "0000-00-00"){
                  data.provider_group.effective_start_date = null;
                }
                this.form.effective_end_date.patchValue(this.dateParser.parse(data.provider_group.effective_end_date));
                this.form.effective_start_date.patchValue(this.dateParser.parse(data.provider_group.effective_start_date));
              }
              for(let key in this.associated['types']){
                let type = this.associated['types'][key];
                this.originalVal[type] = Object.assign([],group[type]);
                this.associated[type].list.sort(item => this.providerGroupForm.controls[type].value.indexOf(type=='provider_ids'?item.User.id:item.id) > -1 ? -1 : 1)
              }
              if(!this.providerGroupForm.contains('id')){
                this.providerGroupForm.addControl('id',new FormControl(group.id));
              }
              self.formSubmitted = self.claimScrubberService.setForInputFields(self.InputFields,self.form,Validators);
          }

        }else if(response.code==-1){
          this.toastr.error(response.msg);

        }

      }
    },err=>{
      this.toastr.error(err.message);
    });
    
    
    // this.SettingService.listProviderGroups({params:queryParams}).subscribe(res => {
    //   debugger
    //   let response = res['response'];
    //   console.log("res: provider detail listing", response);

    //   if(response.code == 0){
    //     let group = this.checkInactiveItems(response.data.provider_group);
    //     this.spTitle = group.specialty_name;
    //     this.providerGroupForm.patchValue(group);
    //     if(!this.providerGroupForm.contains('id')){
    //       this.providerGroupForm.addControl('id',new FormControl(group.id));
    //     }
    //   }
    // })
    // this.fetchProviderGroupDetail()

    // --- fetch plan listing ---
    // this.ShareData.showHideLoader('show');
    // this.SettingService.insurancePlanLookup({params:{cache:false}}).subscribe(res => {
    //   this.ShareData.showHideLoader('hide');
    //   let response = res['response'];
    //   if(response.code == 0){
    //     this.associated.plan_ids.list = response.data;
    //   }
    // });

    // --- fetch location listing ---
    

    // this.ShareData.showHideLoader('show');
    // this.SettingService.getLocationListing({params:locationListingParams}).subscribe(res => {
    //   this.ShareData.showHideLoader('hide');
    //   let response = res['response'];
    //   if(response.code == 0){
    //     this.associated.location_ids.list = response.data;
    //   }
    // });

    // --- fetch provider listing ---
   

    // this.ShareData.showHideLoader('show');
    // this.SettingService.getAllProviders(this.provider_type,{params:billingProviderParams}).subscribe(res => {
    //   this.ShareData.showHideLoader('hide');
    //   let response = res['response'];
    //   if(response.code == 0){
    //     this.associated.provider_ids.list = response.data;
    //   }
    // });
  }
  toggleOption($event, id, type){
    if($event.target.checked == true){
      let index = this.associated[type].selected.findIndex(this.getIndex(id));
      if(index==-1){
        this.associated[type].selected.push(id);
      }
    }else{
      let index = this.associated[type].selected.findIndex(this.getIndex(id));
      if(index > -1){
        this.associated[type].selected.splice(index,1);
      }
    }
    this.assembleCombination(type,this.associated[type].selected);
    let exists = this.checkExistingCombinations();
    // console.log("exists", exists);
    if(exists){
      this.associated.duplicate = exists;
      this.associated.duplicateFound = true;
      this.toastr.info('Selected associated combination already exists!');
    }else{
      this.associated.duplicateFound = false;
      this.associated.duplicate = {};
      this.providerGroupForm.get(type).setValue(this.associated[type].selected);
    }
  }
  checkExistingCombinations(){

    let combinations = this.associated.existingCombinations;
    // console.log("combinations",combinations);
    let l = combinations.length;
    let selectedCombination = this.associated.selectedCombination;
    let found:boolean = true;
    let existingItem:any;
    let existingSet:any = {};
    let txt;
    for(let i=0;i<l;i++){
      found = true;
      existingItem = combinations[i];
      Object.keys(existingItem).forEach((val,key) => {
        txt = existingItem[val];
        if(selectedCombination[val] && selectedCombination[val].indexOf(txt) > -1 && found){
          found = true;
        }else{
          found = false;
        }
        // console.log("txt",txt,'selectedCombination[val]',selectedCombination[val],'val ---',val,'---',found);
        // console.log("found",found);
      });
      // console.log("==================================================");
      /*********************************************************
                  Check Self Combination match
                  If found then ignore that combination
       ********************************************************/
      if(this.formData.mode=='Edit' && this.formData.groupID){
        let newFound : boolean = false;
        if(found){
          Object.keys(existingItem).forEach((val,key) => {
            txt = existingItem[val];
            // let formValue = this.providerGroupForm.value;
            let formValue = Object.assign([],this.originalVal);
            let alias = this.associated.associativeAlias[val];
            if(formValue[alias] && formValue[alias].indexOf(txt) > -1 && found){
              newFound = true;
            }else{
              newFound = false;
            }
          })
        }
        newFound?found=false : found;
      }
      
       /*************************************************************** */
      if(found){
        let alias:string; 
        this.associated.types.forEach(type => {
          alias = this.associated[type].alias;
          if(!existingSet[alias]){
            existingSet[alias] = '';
          }else{
            existingSet[alias] += ','
          }
          existingSet[alias] += existingItem[alias];
        });
      }
    }
    // console.log("existingSet", existingSet);
    return (existingSet && existingSet.provider_id)?existingSet:false;
  }
  getIndex(id){
    return function(element){
      return element == id;
    }
  }
  saveBillingProvider(){
    this.formSubmitted = true;
    if(this.providerGroupForm.valid && !this.associated.duplicateFound){

      if(this.provider_type=='billing'){
        //CC-22520 check MIPS settings for Billing Provider Group on Edit.
        if(this.formData.mode == 'Edit' && this.formData.groupID){

              var paramObj = {params : {group_id : this.formData.groupID}};
              this.ShareData.showHideLoader('show');
              this.SettingService.checkMIPSBillingProviderGroup(paramObj).subscribe(res => {
                this.ShareData.showHideLoader('hide');
                let response = res['response'];
                if(response.code == 0){
                    if(response.data){

                      // Show User Alert
                      this.modalService.open(this.checkMIPSAlertPopupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(status=>{
                        if(status == 'yes'){
                          // Update Billing Provider Group for MIPS
                          this.ShareData.showHideLoader('show');
                          var paramdata = {
                            provider_ids : this.associated.provider_ids.selected.join(','),
                            group_id : this.formData.groupID
                          };
                          this.SettingService.updateMIPSBillingProviderGroup(paramdata).subscribe(res => {
                            this.ShareData.showHideLoader('hide');
                            let response = res['response'];
                            if(response.code == 0){

                              this.saveProviderGroup();

                            }else if(response.code == 1){
                              this.toastr.info(response.msg);
                            }else if(response.code  == -1){
                              this.toastr.error(response.msg);
                            }
                          });
                        }
                        // else{
                        //   this.saveProviderGroup();
                        // }
                      });
                    }
                    else{
                      this.saveProviderGroup();
                    }
                }else if(response.code == 1){
                  this.toastr.info(response.msg);
                }else if(response.code  == -1){
                  this.toastr.error(response.msg);
                }
              });
        }
        else{
          this.saveProviderGroup();
        }
      }
      else{
        this.saveProviderGroup();
      }
    }
  }
  beforeSaveProviderGroup(obj){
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
  }
  saveProviderGroup(){
      let data:any = this.providerGroupForm.getRawValue();
      if(this.provider_type=='billing'){
        this.beforeSaveProviderGroup(data);
      }
      this.ShareData.showHideLoader('show');
      delete data['plan_ids'];
      this.SettingService.saveProviderGroup(data).subscribe(res => {
        this.ShareData.showHideLoader('hide');
        // console.log("res: save group",res);
        let response = res['response'];
        if(response.code == 0){
          this.toastr.success(response.msg);

          if(this.popupSettings.view == 'popup'){
            this.providerUpdated.emit({
              InputFields:this.InputFields,
              id: this.formData.groupID,
              updated_name : data['name']
            });
            this.popupSettings.modalAdd.close();
          }else{
            if(this.provider_type=='billing'){
              this.router.navigate(['setting/profile/billing-providers-group']);
              
            }else if(this.provider_type=='payto'){
              this.router.navigate(['setting/profile/payto-providers-group']);
            }
          }

          
        }else if(response.code == 1){
          this.toastr.info(response.msg);
        }else if(response.code  == -1){
          this.toastr.error(response.msg);
        }
      });
  }

  closeProviderGroup(){
    this.listSettingFlag = true;
    var data = this.ShareData.getLocalData('list-setting');
    let listSetting = data?data : {};
    listSetting['id'] = this.formData.groupID;
    this.ShareData.setLocalData('list-setting',listSetting);
    this.router.navigate(['/setting/profile/'+this.provider_type+'-providers-group'])
  }
  acoTypeList = [];
  getAcoStateConfigurationList(){
    this.ShareData.showHideLoader('show');
    this.acoTypeList = [];
    this.SettingService.getACOStateConfigList({}).subscribe(res=>{
      let response = res['response'];
      this.ShareData.showHideLoader('hide');
      if(response.code == 0){
        if(response.data && response.data['aco_state']){
          this.acoTypeList = response.data['aco_state'];
        }
      }else{
        this.toastr.error(response.msg);
      }
    },err=>{
      this.ShareData.showHideLoader('hide');
      this.toastr.error(err.error.message);
    })
  }
  public get PracticeIDs(): typeof PRACTICEIDs {
    return PRACTICEIDs; 
  }

  IS_DATES_ENABLED(){
    if(this.provider_type=='billing' && (this.current_practice == this.PracticeIDs.COMMUNITY_HOME_PHYSICIANS || this.current_practice == this.PracticeIDs.IN_HOME_MEDICAL_GROUP || this.current_practice == this.PracticeIDs.BANGALI_HEALTH_CARE || this.current_practice == this.PracticeIDs.GERIATRIC_ASSOCIATES_OF_MICHIGAN_PLLC || this.current_practice == this.PracticeIDs.D_AND_G_MEDICAL)){
      return true;
    }else{
      return false;
    }
  }
}
