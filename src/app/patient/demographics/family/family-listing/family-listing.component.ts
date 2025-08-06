import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, UserService } from 'src/app/shared';

@Component({
  selector: 'app-family-listing',
  templateUrl: './family-listing.component.html',
  styleUrls: ['./family-listing.component.css']
})
export class FamilyListingComponent implements OnInit {

  @Input('pid') pid = '';
  @Input('patient') patient = null;
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Output('familyUpdated') familyUpdated = new EventEmitter<any>();
  @ViewChild('choosePatientPopup') choosePatientPopup;
  @ViewChild('familyPopup') familyPopup;
  
  familyList = [];
  path: string[] = [];
  order : Array<any> =[]; //Asc on first click
  FamilyRelations = [];
  
  constructor(
    private modalService: NgbModal,
    private userService : UserService,
    private toasterService : ToastrService,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {

    this.getFamilyRelations();

    
    this.searchFamilyList();
  }

  searchFamilyList(){

    let paramObj = {
      params : {
        pid : this.pid,
      }
    }

    this.shareData.showHideLoader('show');
    this.userService.getFamilyListing(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      let response = res['response'];
      this.familyList = [];
      if(response.code==0){
        if(response.data){
          this.familyList = response.data;
          this.familyList.forEach(element => {
            element.patient_portal_status = element.patient_portal == '0' ? 'N/A' : 'Active';
            element.relation = element.relation ? this.FamilyRelations.filter(p=>p.key==element.relation)[0].value : '';
          });
        }
      }else if(response.code==-1){
        this.toasterService.error(response.msg);
      }
    },err=>{
      this.shareData.showHideLoader('hide');
      this.toasterService.error(err.message);
    });
  }

  registerPatient(family,popupRef){

    this.popupSettings.patient = '';
    this.popupSettings.familyMember = family;
    this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.modal.result.then(popupRes=>{
    });
    
  }
  viewPatient(pid,popupRef){

    this.popupSettings.patient = pid;
    this.popupSettings.modal = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.modal.result.then(popupRes=>{
    });

  }
  deleteFamily(family,popupRef){

    let paramObj = {
      params : {
        del_pid : family.unregister_family_id  ? family.unregister_family_id : family.id
      }
    }

    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.shareData.showHideLoader('show');
        this.userService.deleteFamilyMember(paramObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toasterService.success(response.msg);
            this.searchFamilyList();
            this.familyUpdated.emit(true);

          }else{
            this.toasterService.error(response.msg);
          }
        },err=>{
          this.shareData.showHideLoader('hide');
          this.toasterService.error(err.message);
        });
      }
    });
  }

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

  patientAdded(event){
    console.log('Patient Added:;:',event);
    this.searchFamilyList();
    this.popupSettings.modal.close();
    // this.popupSettings.modal.close('patient_added');
    // if(event){
    //   this.updatedPatient = {id :event.pid , name : event.fname +" "+event.lname}
      
    //   if(!this.chargeID){
    //     if(event && event['CareProvider'] && event['CareProvider']['referring_care'] && event['CareProvider']['referring_care']!="0"){
    //       let referring_provider_obj = {id:event['CareProvider']["referring_care"],name:event['CareProvider']["referring_care_name"]};
    //       this.chargeForm.get('referring_provider_name').setValue(referring_provider_obj);
    //     }
    //   }

    // }
  
  }

  getFamilyRelations(){
    var paramObj = {params : {cache : true}};
    this.userService.getFamilyRelations(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.FamilyRelations = response.data;
      }else{
        this.toasterService.error(response.msg);

      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  addFamilyMember(isRegistered){
    if(isRegistered)
      this.openPatientSearchPopup();
    else
       this.openFamilyPopup();
  }

  openPatientSearchPopup(){
      this.popupSettings.model = this.modalService.open(this.choosePatientPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.popupSettings.model.result.then(resultRes=>{
      });
  }
  
  selectPatientFromList(patient){
    this.popupSettings.model.close();
    // open add family popup.
    this.openFamilyPopup(patient,true);
  }

  openFamilyPopup(patient=null,is_registered=false,is_edit=false){
    this.popupSettings.is_registered = is_registered;
    this.popupSettings.is_edit = is_edit;
    this.popupSettings.pid = this.pid;
    this.popupSettings.patient = patient;
    this.popupSettings.model = this.modalService.open(this.familyPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
    this.popupSettings.model.result.then(resultRes=>{
    });
  }

  onFamilySaved(event){
    if(event){
      this.popupSettings.model.close();
      this.searchFamilyList();
    }
  }

}
