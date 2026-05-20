
export interface ExpenseItem { id:string; category:string; amount:number; currency:string; note?:string; receiptUrl?:string; }
export interface ExpenseReport { id:string; employeeId:string; items:ExpenseItem[]; status:'DRAFT'|'SUBMITTED'|'APPROVED'|'REJECTED'|'PAID'; createdAt:string; }
