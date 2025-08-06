import { Component, OnInit, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-view-edi-file',
  templateUrl: './view-edi-file.component.html',
  styleUrls: ['./view-edi-file.component.css']
})
export class ViewEdiFileComponent implements OnInit {

  @Input('popupSettings') popupSettings:any = {};
  @Input('wrap_text') wrap_text = true;
  constructor(
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {
    
  }

  copayEDIFile()
  {
    try {
          let selBox = document.createElement('textarea');
          selBox.style.position = 'fixed';
          selBox.style.left = '0';
          selBox.style.top = '0';
          selBox.style.opacity = '0';
          selBox.value = this.popupSettings.EDIString;
          document.body.appendChild(selBox);
          selBox.focus();
          selBox.select();
          document.execCommand('copy');
          document.body.removeChild(selBox);
          this.toasterService.success('Copied to clipboard.');
    } catch (error) {
      console.log(error);
    }
  }

  close()
  {
    this.popupSettings.modal.close();
  }
}
