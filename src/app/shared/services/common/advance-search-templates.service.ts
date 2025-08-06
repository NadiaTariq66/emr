import { Injectable, ComponentFactoryResolver, ViewContainerRef } from "@angular/core";
import { AdvanceSearchTemplatesComponent } from "../../components/advance-search-templates/advance-search-templates.component";
import {Observable,Subject} from "rxjs";

@Injectable({
    providedIn: 'root'
  })
export class AdvanceSearchTemplateService{


  constructor( ){}

    getSearchOptionsTemplates(
        searchOptions:any, 
        resolver: ComponentFactoryResolver,
        containerRef: ViewContainerRef):Observable<any>
    {
        containerRef.clear();
        const factory = resolver.resolveComponentFactory(AdvanceSearchTemplatesComponent);
        const componentRef = containerRef.createComponent(factory);
        return new Observable<any>(subs => {
            componentRef.instance.setSearchOption(searchOptions).subscribe(res=>{
                subs.next(res);
                subs.complete();
            });
          });
        // return componentRef.instance.setSearchOption(searchOptions);
    }
  
}