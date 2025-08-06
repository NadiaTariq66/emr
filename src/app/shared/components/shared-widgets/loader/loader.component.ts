import { Component, OnInit, Input, OnChanges,SimpleChanges, SimpleChange } from '@angular/core';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.css']
})
export class LoaderComponent implements OnInit {
@Input('show') showLoader:any = '';
  constructor() { }

  ngOnInit() {
  }
  ngOnChanges(changes: SimpleChanges) {
    if(changes.show){
      
    }else{}
  }

}
