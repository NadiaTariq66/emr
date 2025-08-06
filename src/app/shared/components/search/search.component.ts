import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder, FormArray } from '@angular/forms';
import { CommonSearchService } from '../../services/common/common-search.service';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit {
  @Input('searchOptions') searchOptions:any;
  @Output() results = new EventEmitter<any>();

  form = this.fb.group({});
  selectedOptions:any = [];
  allSelected:boolean = false;
  parentSearchOptions:any;
  showSearchOptions:boolean = false;

  constructor(
    public fb:FormBuilder, 
    public searchService: CommonSearchService,
  ) { }

  ngOnInit() {
    
  }
  
  addControl(s){
    this.selectedOptions.push(s);
    this.form.addControl(s.name,new FormControl(''));
  }
  toggleOption(s){
    if(s.selected){
      this.addControl(s);
    }else{
      let index;
      for(let i = 0;i<this.selectedOptions.length;i++){
        if(s.name == this.selectedOptions[i].name){
          index = i;
          break;
        }
      }
      this.selectedOptions.splice(index,1);
    }
    if(this.searchOptions.fields.length == this.selectedOptions.length){
      this.allSelected = true;
    }else{
      this.allSelected = false;
    }
  }
  toggleSelectAll(selectAll){
    let l = this.searchOptions.fields.length;
    for(let i=0;i<l;i++){
      if(selectAll){
        if(!this.searchOptions.fields[i].selected){
          this.searchOptions.fields[i].selected = true;
          this.addControl(this.searchOptions.fields[i]);
        }
      }else{
        this.searchOptions.fields[i].selected = false;
      }  
    }
    if(!selectAll){
      this.form = this.fb.group({});
      this.selectedOptions = [];
      this.allSelected = false;
    }else{
      this.allSelected = true;
    }
  }
  submitSearch(form){
    let obj = {params:form.value,url:''};
    if(this.searchOptions.url){
      obj.url = this.searchOptions.url;
    }
    this.searchService.searchItem(obj).subscribe(res=>{
      let response = res['response']['data'];
      this.results.emit(response);
    },err=>{

    });
  }
}
