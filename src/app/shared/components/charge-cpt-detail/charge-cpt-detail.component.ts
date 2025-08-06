import { Component, Input, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-charge-cpt-detail',
  templateUrl: './charge-cpt-detail.component.html',
  styleUrls: ['./charge-cpt-detail.component.css']
})
export class ChargeCptDetailComponent implements OnInit {

  @Input('chargeProcedures') chargeProcedures = {
    total_charge_amount:'',
    Procedures:[]
  };
  public scrollConfig: PerfectScrollbarConfigInterface = {}
  constructor() { }

  ngOnInit() {
  }

}
