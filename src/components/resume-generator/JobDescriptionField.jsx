import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

function JobDescriptionField({ value, error, onChange }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="job-description">Job Description</Label>
        <span className="text-xs font-medium text-muted-foreground">
          Required
        </span>
      </div>
      <Textarea
        id="job-description"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste the job description here..."
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "job-description-error" : undefined}
        className="min-h-44 resize-y"
      />
      {error ? (
        <p id="job-description-error" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default JobDescriptionField
