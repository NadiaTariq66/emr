import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { environment } from "../../../environments/environment";
import { api_params } from "./serviceUrls";
  
import { Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators'
import { General } from '../models';
import { Router } from '@angular/router';



@Injectable({
    providedIn : 'root',
})
export class HttpConfig implements HttpInterceptor {
  constructor(private router : Router){}
    token : string;
    tzOffset : string;
    practice_id : string;
    actor_id : string;
    
  intercept (req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    
    this.token = localStorage.getItem('access_token');
    this.tzOffset = String(new Date().getTimezoneOffset());
     
   
     this.practice_id = localStorage.getItem('current_practice_id');
     this.actor_id = localStorage.getItem('user_id');

    if(req.method=="POST"){
      var newReq = req.clone({
        url : environment.BASE_URL  + req.url,
        setParams : {
          token : this.token,
          tz : this.tzOffset,
          actor_id : this.actor_id,
          practice_id : this.practice_id
        }
        
      });
      return next.handle(newReq).pipe(
        map(res=>{ return res ;}
         ),catchError(err=>this.errorHandler(err)));
    //   return next.handle(newReq).pipe(tap(res=>{
    //     if(res instanceof HttpResponse){
    //       this.generalResponse = res.body['response'];
    //       if(this.generalResponse.code==-1){
    //         this.generalResponse.msg="Code -1, Invalid Credentials";
    //       }

    //     }
    //   })).catch(this.errorHandler);
    

    }else if(req.method=="GET")
    {
      var newReq = req.clone({
        url : environment.BASE_URL  + req.url,
        setParams : {
          token : this.token,
          tz : this.tzOffset,
          actor_id : this.actor_id,
          practice_id : this.practice_id   
        }

      });
      return next.handle(newReq).pipe(tap(res=>{
        if(res instanceof HttpResponse){
          var response = res.body['response'];
          if(response.code==-2){
            this.forceLogout();
          }
        }
        return res;
      }));
    }
  }
  // ,catchError(err=>{
  //   return this.errorHandler(err);
  // })


  private errorHandler(error:Response){
    if (error instanceof HttpErrorResponse) {
      console.log('Inside Catching Err1');

      return throwError('Unexpected Error Ocured'); 

    } else if (error instanceof TypeError) {
      console.log('Inside Catching Err2');

      return throwError('Unexpected Error Ocured'); 
    } else if (error instanceof Error) {
      console.log('Inside Catching Err3');

      return throwError('Unexpected Error Ocured'); 
    } else {
      console.log('Inside Catching Err4');

      return throwError('Nobody threw an error but something happened!'); 
    }
    

  }
  private forceLogout(){
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}