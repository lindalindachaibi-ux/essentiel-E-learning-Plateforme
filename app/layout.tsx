import './globals.css'

export const metadata = {
  title: "Essenti'Elle | Formations bien-être",
  description: 'Des formations en ligne pour développer vos compétences dans le bien-être.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
