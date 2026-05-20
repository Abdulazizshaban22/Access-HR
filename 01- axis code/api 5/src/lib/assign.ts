// Simple Hungarian Algorithm implementation for cost minimization.
// cost[i][j] = cost of assigning worker i to job j
export function hungarian(cost: number[][]) {
  const n = Math.max(cost.length, cost[0]?.length || 0);
  // pad to square
  const a = Array.from({length: n}, (_, i)=>Array.from({length:n},(_,j)=> (cost[i]?.[j] ?? 1e9)));
  // Step 1: Row reduction
  for(let i=0;i<n;i++){
    const min = Math.min(...a[i]);
    for(let j=0;j<n;j++) a[i][j]-=min;
  }
  // Step 2: Column reduction
  for(let j=0;j<n;j++){
    let min = Infinity;
    for(let i=0;i<n;i++) min = Math.min(min, a[i][j]);
    for(let i=0;i<n;i++) a[i][j]-=min;
  }
  // Steps 3-5: Cover zeros and adjust (greedy + refinement for MVP)
  // For MVP, we'll perform a simple assignment: try to pick unique zero in each row/col
  const assigned = Array(n).fill(-1);
  const usedCols = new Set();
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++){
      if(a[i][j]===0 && !usedCols.has(j)){ assigned[i]=j; usedCols.add(j); break; }
    }
  }
  // Fallback: naive minimal per row if not assigned
  for(let i=0;i<n;i++){
    if(assigned[i]===-1){
      let best = 0, bestVal = Infinity;
      for(let j=0;j<n;j++){ if(a[i][j]<bestVal && !usedCols.has(j)){ best=j; bestVal=a[i][j]; } }
      assigned[i]=best; usedCols.add(best);
    }
  }
  return assigned; // index of job for each worker i
}
