import { Component, OnInit, Input, EventEmitter, Output, SimpleChange, SimpleChanges, OnChanges } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder, FormArray } from '@angular/forms';
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';
import { ShareDataService } from 'src/app/shared/services';

@Component({
  selector: 'app-search-options',
  templateUrl: './search-options.component.html',
  styleUrls: ['./search-options.component.css'],
  providers: [NgbDropdownConfig]
})
export class SearchOptionsComponent implements OnChanges, OnInit {
  @Input('searchOptions') searchOptions:any = {fields:[]};
  @Input('defaultOptions') defaultOptions:any = [];
  @Input('selectAll') selectAll:boolean = false;
  @Output() dynamicForm = new EventEmitter<any>();

  form = this.fb.group({});
  formData:any = {};
  selectedOptions:any = [];
  selectedCount = 0;
  allOptionsCount = 0;
  allSelected = false;
  parentSearchOptions:any;
  showSearchOptions:boolean = false;

  ngOnInit() {
    this.allOptionsCount = this.getListCount(this.searchOptions.fields);
  }

  constructor(
    public fb:FormBuilder, 
    private dropdownConfig : NgbDropdownConfig,
    private shareData : ShareDataService
  ) { 
    dropdownConfig.autoClose = 'outside';

  }
  ngOnChanges(changes: SimpleChanges) {
    const searchOptions: SimpleChange = changes.searchOptions;
    const defaultOptions: SimpleChange = changes.defaultOptions;
    if(this.selectAll){
      this.toggleSelectAll(true);
    }else{
      this.toggleSelectAll(false);
    }
    if(defaultOptions && defaultOptions.currentValue && Object.keys(defaultOptions.currentValue).length>0){
      this.checkDefaultOptions(defaultOptions.currentValue);
      this.patchDefaultSelectedValues(defaultOptions.currentValue);
    }
  }
  toggleOption(item){
    
    this.checkItem(item);
    if(this.allOptionsCount == this.selectedOptions.length){
      this.allSelected = true;
    }else{
      this.allSelected = false;
    }
    this.returnData();
  }
  checkDefaultOptions(obj){
    if(obj){
      for(let key in obj){
        this.checkDefaultHelper(key);
      }

    }
  }
  checkDefaultHelper(key , arr = this.searchOptions.fields){
    for(let i in arr){
      let item = arr[i];
      if(item.children){
        // if(!item.selected){
          this.checkDefaultHelper(key,item.children);

        // }
      }
      if(item.type!='hidden'){

        if(item.name==key){
          if(!item.selected){
            item.selected=true;
            this.checkItem(item);
          }
          break;
        }else if(item.type=='combo'){
          if(!item.selected){
            var found = false;
            for(let index in item.fields){
              if(item.fields[index].name==key){
                  item.selected=true;
                  this.checkItem(item);
                  found = true;
                  break;
              }
            }
            if(found){
              break;
            }
          }
        }
      }
      
    }
  }
  checkItem(item){
    
    if(item.events && item.events.select){
      item.events.select(this.searchOptions);
    }
    if(item.selected){
      this.selectedOptions.push(item);
      if(item.parent){
        let parentIndex = this.searchOptions.fields.findIndex(el=>el.name == item.parent);
        if(item.requireParent && !this.searchOptions.fields[parentIndex].selected){
          this.searchOptions.fields[parentIndex].selected = item.selected;
          this.selectedOptions.push(this.searchOptions.fields[parentIndex]);
        }
      }
      if(item.children && item.requireChildren){
        this.checkChildren(item);
      }
    }else{
      this.removeItem(item);
      if(item.children){
        this.checkChildren(item);
      }
      if(item.parent){
        let parentIndex = this.selectedOptions.findIndex(el=>el.name == item.parent);
        if(parentIndex > -1 && this.selectedOptions[parentIndex].requireChildren){
          this.removeItem(this.selectedOptions[parentIndex]);
        }
      }
    }
  }
  checkChildren(item){
    item.children.forEach(element => {
      element.selected = item.selected;
      if(item.selected){
        this.selectedOptions.push(element);
      }else{
        if(element.requireParent){
          this.removeItem(element);
        }
      }
    });
  }
  removeItem(item){
    for(let i=0;i<this.selectedOptions.length;i++){
      if(this.selectedOptions[i].name == item.name){
        if(item.fields){
          let count = 0;
          Object.keys( item.fields).forEach(element => {
            if(item.fields[element].name==this.selectedOptions[i].fields[element].name){
              count++;
            }
          });
          if(count == Object.keys( item.fields).length){
            this.selectedOptions.splice(i,1);
            break;
          }

        }else{
          this.selectedOptions.splice(i,1);
          break;
        }
      }
    }
    // let index = this.selectedOptions.findIndex(el=>el.name == item.name);
    // if(index>=0){
    //   this.selectedOptions.splice(index,1);
    // }
  }
  getItemIndex(name){
    return function(element){
      return element.name == name;
    }
  }
  getListCount(list){
    var count = 0;
    list.forEach(element => {
      if(element.children){
        element.children.forEach(child => {
          count++;
        });
      }
      count++;
    });
    return count;
  }
  toggleSelectAll(select,fields:any = null){
    
    this.selectedOptions = [];
    if(!fields || fields == null){
      fields = this.searchOptions.fields;
    }
    this.checkFieldsForToggleAll(select,fields);
    if(select){
      this.allSelected = true;
    }else{
      this.allSelected = false;
    }
    this.returnData();
  }
  checkFieldsForToggleAll(select,fields){
    fields.forEach((e) => {
      e.selected = select;
      this.checkItem(e);
      // if(select)
      // {
      //   this.selectedOptions.push(e);
      // }
      if(e.children)
      {
        this.checkFieldsForToggleAll(select,e.children);
      }
    });
  }
  patchDefaultSelectedValues(obj){
    for(let i=0;i<this.selectedOptions.length;i++){
      if(this.selectedOptions[i].type=='combo' || this.selectedOptions[i].type=='multicheckbox'){
        if(this.selectedOptions[i].fields){
          for(let index in this.selectedOptions[i].fields){
            var field= this.selectedOptions[i].fields[index];
            if(obj[field.name]||obj[field.name]==""||obj[field.name]==null){
              if(field.type=='datepicker'){
                this.selectedOptions[i].fields[index].lastSelectedValue = this.shareData.convertDate(obj[field.name],true);
                this.selectedOptions[i].fields[index].defaultSearch = true;
              }else{
                this.selectedOptions[i].fields[index].lastSelectedValue = obj[field.name];
                this.selectedOptions[i].fields[index].defaultSearch = true;
              }
              
            }
          }
        }else{
          this.selectedOptions[i].lastSelectedValue = obj[this.selectedOptions[i].name];
          this.selectedOptions[i].defaultSearch = true;
        }

      }else if(obj[this.selectedOptions[i].name]||obj[this.selectedOptions[i].name]==""||obj[this.selectedOptions[i].name]==null){
        //To retain Last selected value after user
        //come back to list after add/update record
        // debugger
        if(this.selectedOptions[i].type=='template'){
          let defaultControlValues = [];
          if(this.selectedOptions[i].templateContolList){
            for(let j=0;j<this.selectedOptions[i].templateContolList.length;j++){
              if(obj[this.selectedOptions[i].templateContolList[j]]||obj[this.selectedOptions[i].templateContolList[j]]==""||obj[this.selectedOptions[i].templateContolList[j]]==null){
                defaultControlValues[this.selectedOptions[i].templateContolList[j]] = obj[this.selectedOptions[i].templateContolList[j]];
              }
            }
          }
          this.selectedOptions[i]['defaultTemplateValues'] = defaultControlValues;
          this.selectedOptions[i].defaultSearch = true;

        }else{
          this.selectedOptions[i].lastSelectedValue = obj[this.selectedOptions[i].name];
          if (Array.isArray(this.selectedOptions[i].labelCheckBox)) {
            this.selectedOptions[i].labelCheckBox.forEach(label => {
              if (label.ctrlName && obj.hasOwnProperty(label.ctrlName)) {
                label.value = obj[label.ctrlName];
              }
            });
          }
          this.selectedOptions[i].defaultSearch = true;
        }
        
      }

    }
  }
  returnData(){
    this.formData = {
      selectedOptions:this.selectedOptions,
      searchOptions:this.searchOptions,
      form:this.form
    }
    this.dynamicForm.emit(this.formData);
  }
  addRemoveCombo(item){
    // let name = item.name;
    // let controls = this.combos[name];
    // if(item.selected){
    //   controls.forEach((e,i) => {
    //     e.selected = true;
    //     if(e.type == 'select' || e.default){
    //       this.addRemoveControl(e);
    //     }
    //     this.prepareSelectedList(e);
    //   });
    // }else{
    //   controls.forEach((e,i) => {
    //     if(this.form.contains(e.name)){
    //       e.selected = false;
    //       this.addRemoveControl(e);
    //       this.prepareSelectedList(e);
    //     }
    //   });
    // }
  }
}
