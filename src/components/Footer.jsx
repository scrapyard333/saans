import { Github, Wind } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-ink/5 mt-12">
      <div className="max-w-3xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-ink/50">
        <div className="flex items-center gap-2">
          <Wind className="w-4 h-4 text-teal" />
          <span>Saans — built as a final project, powered by live air quality data and AI.</span>
        </div>
        <a
          href="https://github.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 hover:text-teal transition-colors"
        >
          <Github className="w-4 h-4" />
          Source on GitHub
        </a>
      </div>
    </footer>
  )
}
