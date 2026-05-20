
import { Injectable } from '@nestjs/common';
import { Candidate, Review360 } from './types';

@Injectable()
export class TalentService {
  rank(cands: Candidate[]) {
    // simple ranking by score then stage priority
    const priority = {OFFER:5,INTERVIEW:4,SCREEN:3,APPLIED:2,HIRED:1,REJECTED:0};
    return (cands||[]).slice().sort((a,b)=> (Number(b.score||0)-Number(a.score||0)) || (priority[b.stage]-priority[a.stage]));
  }
  avg360(reviews: Review360[]) {
    if (!reviews?.length) return 0;
    return reviews.reduce((s,r)=>s+Number(r.score||0),0)/reviews.length;
  }
}
