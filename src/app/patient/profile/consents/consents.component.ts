import { Component, OnInit } from '@angular/core';
import { Router } from '../../../../../node_modules/@angular/router';

@Component({
  selector: 'app-consents',
  templateUrl: './consents.component.html',
  styleUrls: ['./consents.component.css']
})
export class ConsentsComponent implements OnInit {

  constructor(private router : Router) { }

  ngOnInit() {
    console.log('Patient Profile Consents init:',this.router.url);

  }

}
