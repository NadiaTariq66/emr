import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-denial-professional-claims',
  templateUrl: './denial-professional-claims.component.html',
  styleUrls: ['./denial-professional-claims.component.css']
})
export class DenialProfessionalClaimsComponent implements OnInit {

  @Input('patient_id') patient_id = "";
  @Input('popupSettings') popupSettings:any = {view:'template'};
  current_Tab="pending";
  constructor(
    public router : Router,
  ) { }

  ngOnInit() {
  }

}
