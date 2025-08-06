import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-denial-claims-resolved',
  templateUrl: './denial-claims-resolved.component.html',
  styleUrls: ['./denial-claims-resolved.component.css']
})
export class DenialClaimsResolvedComponent implements OnInit {

  @Input('patient_id') patient_id = "";
  @Input('popupSettings') popupSettings:any = {view:'template'};
  @Input('type') type = "professional";
  constructor(
    private router : Router,
  ) { }

  ngOnInit() {

    if(this.popupSettings.view == 'template')
       this.type =  this.router.url.search('billing/denied-claims/dental')!=-1 ? 'dental' : this.router.url.search('billing/denied-claims/institutional')!=-1 ? 'institutional' : 'professional';

  }

}
