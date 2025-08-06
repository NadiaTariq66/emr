export class patientSearch{
    url:'providers/patients_search.json';
    fields: [
    {label:'First Name',name:'fname',value:'',type:'text'},
    {label:'Last Name',name:'lname',value:'',type:'text'},
    {
      label:'Practice',
      name:'practice',
      value:'',
      type:'select',
      options:[
        {name:"p1",value:"p1",label:"Practice 1"},
        {name:"p2",value:"p2",label:"Practice 2"}
      ]
    },
    {
      label:'Location',
      name:'location',
      value:'',
      type:'select',
      options:[
        {name:"l1",value:"l1",label:"Location 1"},
        {name:"l2",value:"l2",label:"Location 2"}
      ]
    },
    {
      label:'AWV',
      name:'awv',
      value:'',
      type:'checkbox',
    }
  ];
}
// fname=Rebel1&lname=Patient&full_name=Rebel1 Patient&practice_id=102&location_id=198&ssn=3241&token={{token}}&tz=-300&mrn=10806&dob=01/26/1960&provider_id=1143&sex=Male&is_active=1&phone=3436360360&email=martin.roomi1%2Brebel1pt@gmail.com&page=1&limit=4