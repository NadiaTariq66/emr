import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-denial-dental-claims',
  templateUrl: './denial-dental-claims.component.html',
  styleUrls: ['./denial-dental-claims.component.css']
})
export class DenialDentalClaimsComponent implements OnInit {

  @Input('patient_id') patient_id = "";
  @Input('popupSettings') popupSettings:any = {view:'template'};
  current_Tab="pending";
  
  constructor(
    public router : Router,
  ) { }

  ngOnInit() {
  }

}
