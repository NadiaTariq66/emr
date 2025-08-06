import { Component, OnInit } from '@angular/core';
import { api_params } from 'src/app/shared';

@Component({
  selector: 'app-era-problem-list',
  templateUrl: './era-problem-list.component.html',
  styleUrls: ['./era-problem-list.component.css']
})
export class EraProblemListComponent implements OnInit {

  //#region " Properties "

  eraSettings={
    searchOptionURL:api_params.GET_ERA_SEARCH_URL,
    era_status: '3', //'problems'
    is_denied :false
  }

  //#endregion " Properties "

  //#region " Constructor and Component Hooks "

  constructor(){}

  ngOnInit() {

  }

  //#endregion " Constructor and Component Hooks "

  //#region " Private Methods "

  //#endregion " Private Methods "

  //#region " Helper Methods "

  //#endregion " Helper Methods "
 

}
