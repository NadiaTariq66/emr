import { Injectable } from '@angular/core';
import { HttpEvent, HttpRequest, HttpResponse, HttpInterceptor, HttpHandler } from '@angular/common/http';

import { startWith, tap } from 'rxjs/operators';
import {Observable, of, observable} from 'rxjs';
import { environment } from "../../../environments/environment";


import { RequestCache } from './request-cache.service';
import { Router } from '@angular/router';

@Injectable()
export class CachingInterceptor implements HttpInterceptor {
  constructor(private cache: RequestCache , private router : Router) {}
  token : string;
  tzOffset : string;
  practice_id : string;
  actor_id : string;

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    this.token = localStorage.getItem('access_token');
    this.tzOffset = String(new Date().getTimezoneOffset());
     
   
     this.practice_id = localStorage.getItem('current_practice_id');
     this.actor_id = localStorage.getItem('user_id');

    const cachedResponse = this.cache.get(req);
    return cachedResponse ? of(cachedResponse) : this.sendRequest(req, next, this.cache);
  }

  sendRequest(
    req: HttpRequest<any>,
    next: HttpHandler,
    cache: RequestCache): Observable<HttpEvent<any>> {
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
                tap(event => {
                  if (event instanceof HttpResponse) {
                    cache.put(req, event);
                  }
                })
              );
            // return next.handle(newReq).pipe(
            //   map(res=>{ return res ;}
            //    ),catchError(err=>this.errorHandler(err)));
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
            return next.handle(newReq).pipe(
                tap(event => {
                  if (event instanceof HttpResponse) {
                    var response = event.body['response'];
                    if(response.code==-2){
                              this.forceLogout();
                    }else{
                        cache.put(req, event);

                    }
                  }
                })
              );
            
          }
   
  }
  private forceLogout(){
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}