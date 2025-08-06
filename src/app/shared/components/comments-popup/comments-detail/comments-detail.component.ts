import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-comments-detail',
  templateUrl: './comments-detail.component.html',
  styleUrls: ['./comments-detail.component.css']
})
export class CommentsDetailComponent implements OnInit {

  constructor(private modalService: NgbModal) { }
  @Input('title') title = 'Comments Detail';
  @Input('comments') comments = [];
  ngOnInit() {
  }
  openCommentsDetailPopup(popupRef){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false});
  }

}
