import { api_params } from "../services/serviceUrls";



/*Convert Date from mm/dd/yyyy into yyyy-mm-dd format  */
export function convertDate(date){
    //console.log('Converting Date:',date);
    var d = date.split('/');
    var month = d[0];
    var day = d[1];
    var year = d[2];
    return year+'-'+month+'-'+day;
}

export function focusInvalidField(form){
    for(let key in form.controls){
      if(form.get(key).invalid){
        var ele = document.querySelector('#'+key);
        if(ele){
          ele.scrollIntoView({ behavior: 'smooth' });

        }
        break;

      }
      

    }
  }
