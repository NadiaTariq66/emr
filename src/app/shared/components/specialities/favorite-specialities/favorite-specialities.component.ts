import { Component, OnInit, Output, EventEmitter, Input, OnChanges } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService, ShareDataService } from '../../../services';
import { FormGroup, FormControl } from '@angular/forms';
import { Observable, Subject, merge } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';

@Component({
  selector: 'app-favorite-specialities',
  templateUrl: './favorite-specialities.component.html',
  styleUrls: ['./favorite-specialities.component.css']
})
export class FavoriteSpecialitiesComponent implements OnInit,OnChanges {
  @Input ('userSpecialities') userSpecialities:any = [];
  @Input ('userId') userId:any;
  @Input ('isDisable') isDisable:boolean = false;
  @Input ('form') form:FormGroup;
  @Output('specialitiesList') specialitiesListEmitter:EventEmitter<any> = new EventEmitter();
  activeModal:NgbActiveModal;
  private user_id;
  private specialtyList;
  allSpecialities:any = {};
  selectedSpecialities:any = {};

  constructor(
    public CommonService:CommonService,
    public modalService:NgbModal,
    public shareData: ShareDataService
  ) { }

  ngOnInit() {
    this.user_id = this.userId;
  }
  ngOnChanges(changes){
    if(changes && changes.userId){
      if(changes.userId.currentValue){
        this.user_id = changes.userId.currentValue;
      }else{
        this.user_id = "";

      }
    }
  }
  resetSpecialtyModels(){
    this.allSpecialities = {
      name:'all',
      sortBy:"title",
      ascending:true,
      selectAll:false,
      selectedCount:0,
      filter:'',
      list:[],
      raw:[],
      temp:[]
    };
    this.selectedSpecialities = {
      name:'selected',
      sortBy:"title",
      ascending:true,
      selectAll:false,
      selectedCount:0,
      filter:'',
      list:[],
      raw:[],
      temp:[]
    };
  }
  openSpecialitiesPopup(content){
    if((this.user_id && this.user_id!='' && !this.isDisable && this.user_id.id!='')){
      this.resetSpecialtyModels();
      this.activeModal = this.modalService.open(content, { size: 'lg' });
      this.getSpecialities();
    }
  }
  closeSpecialtiesPopup(){
    this.resetSpecialtyModels();
    this.activeModal.close();
  }
  getSpecialities(){
    if(!this.allSpecialities.raw || this.allSpecialities.raw.length == 0){
      this.shareData.showHideLoader('show');
      this.CommonService.getAllSpecialities().subscribe(res=>{
        this.shareData.showHideLoader('hide');
        var response = res['response'];
        if(response.code==0){
          this.allSpecialities.raw = response.data || [];
          if(this.allSpecialities.raw.length > 0){
            this.allSpecialities.list = this.allSpecialities.list.concat(this.allSpecialities.raw);
            this.allSpecialities.list.sort(this.sortComparison(this.allSpecialities.sortBy));
            if(this.userSpecialities.length > 0){
              this.resetSelectedSpecialities();
            }
          }
        }
      },err=>{});
    }
  }
  resetSelectedSpecialities(){
    let al = this.allSpecialities.list.length;
    let ul = this.userSpecialities.length;
    let a,u,id;
    for(u = 0;u<ul;u++){
      if(this.userSpecialities[u].UserSpecialty){
        id = this.userSpecialities[u].UserSpecialty.specialty_id;
      }else{
        id = this.userSpecialities[u].specialty_id;
      }
      for(a = 0;a<al;a++){
        if(id == this.allSpecialities.list[a].id){
          this.allSpecialities.list[a].selected = true;
          this.toggleSpeciality(this.allSpecialities,this.allSpecialities.list[a]);
          break;
        }
      }
    }
    this.moveSpecialitiesToList(this.allSpecialities,this.selectedSpecialities);
  }
  toggleSpeciality(listObj,speciality){
    if(speciality.selected){
      listObj.selectedCount++;
      listObj.temp.push(speciality);
    }else{
      listObj.selectedCount--;
      listObj.temp.splice(listObj.temp.findIndex(this.provideIndex(speciality.taxonomy_code)),1);
    }
    listObj.selectAll = (listObj.selectedCount == listObj.raw.length)?true:false;
  }
  toggleSelectAll(listObj){
    listObj.list.map(x => {
      x.selected = listObj.selectAll;
    });
    if(listObj.selectAll){
      listObj.temp = listObj.temp.concat(listObj.list);
      listObj.selectedCount = listObj.list.length;
    }else{
      listObj.temp = [];
      listObj.selectedCount = 0;
    }
  } 
  moveSpecialitiesToList(fromList,toList){
    
    
      let index;
      fromList.temp.map(x => {
        x.selected = false;
        if(!fromList.selectAll || (fromList.selectAll && fromList.temp.length != fromList.raw.length)){
          index = fromList.list.findIndex(this.provideIndex(x.taxonomy_code));
          fromList.list.splice(index,1);
          index = fromList.raw.findIndex(this.provideIndex(x.taxonomy_code));
          fromList.raw.splice(index,1);
        }
      });
      if(fromList.selectAll && fromList.temp.length == fromList.raw.length){
        fromList.list = [];
        fromList.raw = [];
      }
      toList.list = toList.list.concat(fromList.temp);
      toList.raw = toList.raw.concat(fromList.temp);
      toList.list.sort(this.sortComparison(toList.sortBy,toList.ascending));
      fromList.temp = [];
      fromList.selectAll = false;
      fromList.selectedCount = 0;
  }
  provideIndex(code){
    return function(el){
      return code === el.taxonomy_code
    }
  }
  sortList(listObj:any,sortBy:string){
    if(listObj.sortBy == sortBy){
      listObj.ascending = !listObj.ascending;
    }else{
      listObj.sortBy = sortBy;
      listObj.ascending = true;
    }
    listObj.list.sort(this.sortComparison(listObj.sortBy,listObj.ascending));
  }
  sortComparison(prop,ascending:boolean = true){
    return function(a,b){
      if (a[prop] < b[prop]){
        return ascending ? -1:1;
      }
      if (a[prop] > b[prop]){
        return ascending ? 1:-1;
      }   
      return 0;
    }
  }
  filterList(listObj,evt,searchTxt= ''){
    if(evt && evt.target.value){
      searchTxt = evt.target.value;
    }
    let sortList:any = [];
    sortList = sortList.concat(this.allSpecialities.raw);
    searchTxt =  searchTxt?searchTxt.toLowerCase() : '';
    listObj.list = sortList.filter(this.filterHelper(searchTxt));
    listObj.list.sort(this.sortComparison(listObj.sortBy,listObj.ascending));
  }
  filterHelper(txt){
    return function(el){
      return el.title.toLowerCase().indexOf(txt) > -1 || el.taxonomy_code.toLowerCase().indexOf(txt) > -1;
    }
  }
  saveList(){
    let id = "";
    let data:any; 
    this.selectedSpecialities.list.map(function(el){
      if(id != ""){
        id += ",";
      }
      id += el.id;
    });
    data = {
      id:id,
      user_id:this.user_id
    };
    this.shareData.showHideLoader('show');
    this.CommonService.updateSpecialities(data).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      if(response.code==0){
        this.specialitiesListEmitter.emit(this.selectedSpecialities.list);
        this.closeSpecialtiesPopup();
      }
    },err=>{});
  }
  onPaste(event: ClipboardEvent) {
    let clipboardData = event.clipboardData || window['clipboardData'];
    let pastedText = clipboardData.getData('text');
    // this.allSpecialities.filter = pastedText;
    this.filterList(this.allSpecialities,null,pastedText);
  }
}
