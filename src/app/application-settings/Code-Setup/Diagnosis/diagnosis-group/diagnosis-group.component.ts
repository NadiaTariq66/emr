import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NoWhitespaceValidator } from 'src/app/shared/components/validators/custom-validator';
import { ToastrService } from 'ngx-toastr';
import { 
  BatchesService,
  // CommonService, 
  // SettingService, 
  // CommonSearchService, 
  // groupValidator, 
  // npiValidator,
  ShareDataService 
 } from '../../../../shared';
@Component({
  selector: 'app-diagnosis-group',
  templateUrl: './diagnosis-group.component.html',
  styleUrls: ['./diagnosis-group.component.css']
})
export class DiagnosisGroupComponent implements OnInit {

  @Input('form') form:FormGroup;
  @Input('input') input:string = '';
  @Input('showDescription') showDescription:boolean = false;

  associated:any = {
    setCount:new Array(1),
    itemCount: new Array(4)
  }
  inputControl:any;

  constructor() { }

  ngOnInit() {
    this.inputControl = this.form.controls[this.input];
  }
  patchGroup(){
    Object.keys(this.inputControl).forEach((val,key) => {
      
    });
  }
}
