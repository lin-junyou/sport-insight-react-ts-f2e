export function Footer() {
  return (
    <footer className="border-t py-8 text-center text-sm text-muted-foreground">
      <div className="mx-auto max-w-6xl px-4">
        <p>Sport Insight — evidence-based sports science & technology.</p>
        <p className="mt-1">© {new Date().getFullYear()} Sport Insight. Built with .NET & React.</p>
      </div>
    </footer>
  )
}
