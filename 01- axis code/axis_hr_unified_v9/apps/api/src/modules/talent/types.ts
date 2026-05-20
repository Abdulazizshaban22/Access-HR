
export interface Vacancy { id:string; title:string; dept?:string; stage?:string; }
export interface Candidate { id:string; name:string; email?:string; phone?:string; vacancyId:string; stage:'APPLIED'|'SCREEN'|'INTERVIEW'|'OFFER'|'HIRED'|'REJECTED'; score?:number; }
export interface Review360 { id:string; employeeId:string; reviewerId:string; kpi:string; score:number; note?:string; createdAt:string; }
export interface Course { id:string; title:string; url?:string; hours?:number; }
export interface Enrollment { id:string; employeeId:string; courseId:string; status:'ENROLLED'|'IN_PROGRESS'|'DONE'; }
