import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-settings-tabs',
  templateUrl: './user-settings-tabs.component.html',
  styleUrls: ['./user-settings-tabs.component.css']
})
export class UserSettingsTabsComponent implements OnInit {

  constructor(public router : Router) { }

  ngOnInit() {
  }

}
