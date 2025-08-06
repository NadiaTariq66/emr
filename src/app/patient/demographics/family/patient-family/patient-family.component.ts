import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-patient-family',
  templateUrl: './patient-family.component.html',
  styleUrls: ['./patient-family.component.css']
})
export class PatientFamilyComponent implements OnInit {

  @Input('pid') pid = '';
  @Input('patient') patient = null;
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Output('familyUpdated') patientFamilyUpdated = new EventEmitter<any>();
  current_tab = 'income';

  constructor() { }

  ngOnInit() {
  }

  familyUpdated(event){

  }
  incomeUpdated(event){
    
  }



}
