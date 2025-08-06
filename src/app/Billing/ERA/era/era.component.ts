import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ShareDataService } from 'src/app/shared';

@Component({
  selector: 'app-era',
  templateUrl: './era.component.html',
  styleUrls: ['./era.component.css']
})
export class EraComponent implements OnInit,OnDestroy {
current_practice = localStorage.getItem('current_practice_id');
  constructor(
    public router : Router,
    private shareData: ShareDataService,
  ) { }

  ngOnInit() {
  }
  ngOnDestroy(){
    this.shareData.clearLocalData('era-list-setting');
  }

}
