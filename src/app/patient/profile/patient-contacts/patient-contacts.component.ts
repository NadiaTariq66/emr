import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '../../../../../node_modules/@angular/router';
import { FormGroup, FormControl, FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-patient-contacts',
  templateUrl: './patient-contacts.component.html',
  styleUrls: ['./patient-contacts.component.css']
})
export class PatientContactsComponent implements OnInit {
  testForm:FormGroup;
  constructor(private router : Router, public fb:FormBuilder ) { }

  ngOnInit() {
    console.log('Patient Profile Contacts init:',this.router.url);
    this.testForm = this.fb.group({
      testInput:['']
    });
  }
  onSubmit(){
    console.log(this.testForm.value);
  }
}
