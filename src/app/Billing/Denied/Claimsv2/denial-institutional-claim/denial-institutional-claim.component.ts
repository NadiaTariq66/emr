import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-denial-institutional-claim',
  templateUrl: './denial-institutional-claim.component.html',
  styleUrls: ['./denial-institutional-claim.component.css']
})
export class DenialInstitutionalClaimComponent implements OnInit {

  @Input('patient_id') patient_id = "";
  @Input('popupSettings') popupSettings:any = {view:'template'};
  current_Tab="pending";
  constructor(
    public router : Router,
  ) { }

  ngOnInit() {
  }

}
