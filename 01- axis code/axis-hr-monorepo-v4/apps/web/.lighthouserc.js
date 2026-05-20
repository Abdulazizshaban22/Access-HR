module.exports = {
  ci: {
    collect: {
      startServerCommand: 'pnpm dev',
      url: ['http://localhost:3000/', 'http://localhost:3000/hr/planner', 'http://localhost:3000/hr/minutes/upload']
    },
    assert: { preset: 'lighthouse:recommended' },
    upload: { target: 'temporary-public-storage' }
  }
}