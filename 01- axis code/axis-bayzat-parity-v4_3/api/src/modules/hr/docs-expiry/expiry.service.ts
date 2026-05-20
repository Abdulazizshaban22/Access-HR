
// api/src/modules/hr/docs-expiry/expiry.service.ts
import { Injectable } from '@nestjs/common'
type Doc = { employeeId:string, type:'iqama'|'passport'|'contract'|'license', expiresAt:string }
@Injectable()
export class ExpiryService{
  check(docs: Doc[], today = new Date()){
    const soon: any[] = []
    for(const d of docs){
      const days = Math.ceil((new Date(d.expiresAt).getTime() - today.getTime())/ (1000*60*60*24))
      if(days <= 60){ // threshold
        soon.push({ employeeId: d.employeeId, type: d.type, days })
      }
    }
    return soon.sort((a,b)=> a.days - b.days)
  }
}
