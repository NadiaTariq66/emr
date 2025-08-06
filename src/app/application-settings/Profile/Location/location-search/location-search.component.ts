import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Observable, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators';
import { PatientService, SettingService } from 'src/app/shared';
import { NgbModal, NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-location-search',
  templateUrl: './location-search.component.html',
  styleUrls: ['./location-search.component.css']
})
export class LocationSearchComponent implements OnInit {

@Input() parentForm;
  @Input() controlName;
  @Input() controlID;
  @Input() formSubmitted;
  @Input() updatedLocation;
  @Input() componentName="";
  @Output() selectedLocation = new EventEmitter<any>();
  // @Output() clearAddressList = new EventEmitter<any>();
  @Output() modalClosed = new EventEmitter<any>();
  showInputLoader : boolean = false;
  locationList = [];
  modalRef:NgbModalRef;
  

  constructor(
    private settingService : SettingService,
    private modalService : NgbModal 
  ) { }

  ngOnInit() {

  }
  ngOnChanges(changes){
    if(changes){
      if(changes['formSubmitted']){
        if(changes['formSubmitted']['currentValue']){
          this.formSubmitted = changes.formSubmitted.currentValue;
        }
      }

      //When attached location's name is updated it must
      //be updated in field also
      if(changes['updatedLocation']){
        if(changes['updatedLocation']['currentValue']){
          this.updateLocationName(changes.updatedLocation.currentValue);

        }
        
      }
    }

  }
  searchLocation = (text$: Observable<string>) =>
      text$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
     
      switchMap(term =>term.length<3?[]:this.getLocationList(term))
      )
  locationFormatter = (location) =>{
    // console.log('Formatter:',location);
    if(location){
      if(location.id && location.name){
        this.selectLocation(location.id);
        return location.name;

      }
      else{
        return location;
      }
    }else{
      //This check is only for fee schedule
      //component to provide 'All' option selection.
      // console.log('Location COmponent Name:',this.componentName);
      if(this.componentName!=""){
        this.selectLocation({id : '',name:'All'});
        return "All";


      }else{
        this.selectLocation('');

      }
    }
  } 
  getLocationList(keyword?:string){

    this.showInputLoader = true;
     var result= this.settingService.getLocationListing({
      params:{
      keyword : keyword,
      // response : 'detailed'
      
    }});
    return result.pipe(map(res=>{
    this.showInputLoader = false;

      this.locationList = res['response']['data'];
      
      return res['response']['data']
    },err=>{
    this.showInputLoader = false;

    }))
  }
  clearLookup(val,instanceRef){
      
    setTimeout(() => {
      // debugger;
      var value = this.parentForm.controls[this.controlName].value;
      if(typeof(value)=='object'){
    
      }else if((typeof value=='string'||typeof value=='undefined') && this.parentForm.controls[this.controlName].dirty){
        
        instanceRef.dismissPopup();
        this.showInputLoader = false;
        if(this.parentForm.controls[this.controlName]){
          this.parentForm.get(this.controlName).reset('');
          this.parentForm.controls[this.controlName].setValue('');
        }
        
      }
    }, 200); 
  }
  selectLocation(id){
    // debugger;
    //This check is only for fee schedule
    //component to provide 'All' option selection.
    if(this.componentName!=""){
      
      if(id.name){
        if(this.parentForm.get(this.controlID)){
          this.parentForm.get(this.controlID).setValue('');
    
        }
      }else{
        if(this.parentForm.get(this.controlID)){
          this.parentForm.get(this.controlID).setValue(id);
        }
      }
    }else{
      if(this.parentForm.get(this.controlID)){
        this.parentForm.get(this.controlID).setValue(id);
  
      }
    }


  }
  openLocationSearchPopup(popupRef){
    console.log('form:',this.parentForm.controls[this.controlID]);
    if(this.parentForm.controls[this.controlName].status!='DISABLED'){
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.modalRef.result.then(resultRes=>{
        // if(this.parentForm.get('provider')){
        //   this.locationList = [];
        //   if(this.parentForm.get('provider').value!=''){
        //     this.modalClosed.emit()
        //   }
        // }
       
      });
    }
  }

  //When Location is loaded by double-click or from listing menu
  selectLocationFromList(location){
    //console.log('Selected location ...:',location)
    this.parentForm.get(this.controlName).setValue(location);
    this.modalRef.close();

  }

  //When attached Location's name is updated or changed
  updateLocationName(location){
    //console.log('Updating Location Name:',location,':',this.parentForm.get(this.controlID).value);
    if(this.parentForm.get(this.controlID).value==location.id){
      this.parentForm.get(this.controlName).setValue(location.name);
    }

  }
  clearLookupSearch(){
    if(this.parentForm.controls[this.controlName].status!="DISABLED"){
      if(this.parentForm.controls[this.controlName]){
        this.parentForm.controls[this.controlName].reset();
        this.parentForm.controls[this.controlName].setValue('');

      }
    }
    
  }
 
  selectedItem(item){
    //console.log('Selected Item:',item);

  }

}
