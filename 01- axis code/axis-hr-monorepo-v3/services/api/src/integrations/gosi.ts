// GOSI enrollment/update stub
export async function enrollEmployee(employeeId: string, wage: number) {
  // TODO: call GOSI e-services; update GosiEnrollment table
  return { ok: true, emp: employeeId, wage };
}
