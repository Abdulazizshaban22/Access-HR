
// tailwind.config.js (إضافة الألوان المعتمدة)
module.exports = {
  darkMode: ['class', '[data-theme="oasis-dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'oklch(var(--bg))',
        fg: 'oklch(var(--fg))',
        primary: 'oklch(var(--primary))',
        secondary: 'oklch(var(--secondary))',
        muted: 'oklch(var(--muted))',
        border: 'oklch(var(--border))',
        success: 'oklch(var(--success))',
        warning: 'oklch(var(--warning))',
        danger: 'oklch(var(--danger))',
      }
    }
  }
}
