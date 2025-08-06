import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Params } from '@angular/router';

@Component({
  selector: 'app-edit-patient-insurance',
  templateUrl: './edit-patient-insurance.component.html',
  styleUrls: ['./edit-patient-insurance.component.css']
})
export class EditPatientInsuranceComponent implements OnInit {
  pid = '';
  insurance_id = '';
  modeParamSubscription;
  constructor(private route: ActivatedRoute) { }

  ngOnInit() {
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.pid = p.get('id');
      this.insurance_id = p.get('insurance_id');
    });
  }
  ngOnDestroy(){
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
  }
}
