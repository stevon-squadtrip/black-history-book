export const metadata = {
  title: '28 Days of Amazing People - Black History Month 2026',
  description: 'An interactive educational experience celebrating Black History Month with stories, quizzes, and activities for children.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  )
}
