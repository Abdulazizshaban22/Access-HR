
  // gosi.service.ts
  import { Injectable } from '@nestjs/common'

  @Injectable()
  export class GosiService {
    sandbox(payload:any){ 
      // TODO: call external sandbox API or mock
      return { ok:true, echo: payload, provider: 'gosi' }
    }

    status(employeeId:string){
      // TODO: fetch cached status for employee (iqama expiry, gosi match, contract state...)
      return { employeeId, status:'pending' }
    }

checkEligibility(nationalId:string){ return { nationalId, eligible:true } }

  }
