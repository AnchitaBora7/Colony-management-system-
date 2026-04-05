import './globals.css'

export const metadata = {
  title: 'Colony Membership System | CSS 2212',
  description: 'MIT Bengaluru - Database Systems Lab Mini Project',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
