import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, UserService } from 'src/app/shared/services';

@Component({
  selector: 'app-smart-phrases-popup',
  templateUrl: './smart-phrases-popup.component.html',
  styleUrls: ['./smart-phrases-popup.component.css']
})
export class SmartPhrasesPopupComponent implements OnInit {

  constructor(
      public modalService:NgbModal,
      public shareData: ShareDataService,
      private userService: UserService,
      private toasterService: ToastrService
    ) { }

  ngOnInit() {
    this.getSmartPhrases();
  }
  modalRef: any;
  openSmartPhrasePopup(content){
      this.modalRef = this.modalService.open(content, { size: 'lg' });
  }
  searchText: string = '';
  smartPhrasesList = [];
  getSmartPhrases() {
    let paramObj = {
      params : {
        type : ""
      }
    }
    this.smartPhrasesList = [];
    this.shareData.showHideLoader("show");
    this.userService.getSmartPhraseList(paramObj).subscribe((res: any) => {
      this.shareData.showHideLoader("hide");
      let response = res['response'];
      if(response.code == 0){
        this.smartPhrasesList = response.data;
      }else{
        this.toasterService.error(response.msg);
      }
    }, error => {
      console.error('Error fetching smart phrases:', error);
      this.toasterService.error('Failed to fetch smart phrases');
    });
  }
  filterHelper(txt){
    return function(el){
      return el.title.toLowerCase().indexOf(txt) > -1;
    }
  }
  filterList(evt,searchTxt= ''){
    if(evt && evt.target.value){
      searchTxt = evt.target.value;
    }
    let sortList:any = [];
    searchTxt =  searchTxt?searchTxt.toLowerCase() : '';
    this.smartPhrasesList = sortList.filter(this.filterHelper(searchTxt));
  }
}
