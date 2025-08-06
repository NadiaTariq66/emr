import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-patient-billing',
  templateUrl: './patient-billing.component.html',
  styleUrls: ['./patient-billing.component.css']
})
export class PatientBillingComponent implements OnInit {

  pid : string;
  modeParam : string;
  modeParamSubscription;
  paramSubscription;
  constructor(
    public router: Router,
    private route : ActivatedRoute
  ) { }

  ngOnInit() {

    //this.pid = localStorage.getItem('pid');
    this.paramSubscription = this.route.parent.params.subscribe(param=>{
      this.pid = param.id;

    });
     this.modeParamSubscription = this.route.queryParamMap.subscribe(param=>{
      this.modeParam = param.get('mode');
     })

  }

  ngOnDestroy(){

    if(this.modeParamSubscription)
       this.modeParamSubscription.unsubscribe();
    if(this.paramSubscription)
       this.paramSubscription.unsubscribe();
  }
  checkPaymentURL(){
    if(this.router.url.indexOf('/patient/')>-1 && 
    (this.router.url.indexOf('/billing/payments') >-1 || 
    this.router.url.indexOf('/financial-summary') > -1|| 
    this.router.url.indexOf('/billing/patient-payment') > -1)){
     return true; 
    }
  }

}
