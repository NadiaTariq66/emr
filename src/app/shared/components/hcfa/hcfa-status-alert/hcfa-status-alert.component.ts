import { Component, OnInit, Input } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-hcfa-status-alert',
  templateUrl: './hcfa-status-alert.component.html',
  styleUrls: ['./hcfa-status-alert.component.css']
})
export class HcfaStatusAlertComponent implements OnInit {

  @Input('hcfa_errors_list') hcfa_errors_list = [];
  public scrollConfig: PerfectScrollbarConfigInterface = {};
  
  constructor() { }

  ngOnInit() {
    
    
  }

}
