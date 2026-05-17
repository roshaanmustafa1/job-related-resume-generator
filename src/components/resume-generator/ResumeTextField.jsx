import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

function ResumeTextField({ value, sourceError, onChange }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="current-cv-text">Current CV Text</Label>
      <Textarea
        id="current-cv-text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste your current CV text here..."
        aria-invalid={Boolean(sourceError)}
        aria-describedby="current-cv-helper"
        className="min-h-40 resize-y"
      />
      <p id="current-cv-helper" className="text-sm text-muted-foreground">
        Provide either your CV text here or upload a PDF resume below.
      </p>
    </div>
  )
}

export default ResumeTextField
