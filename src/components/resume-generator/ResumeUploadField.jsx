import { useRef } from "react"
import { FileText, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function isPdfFile(file) {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  )
}

function ResumeUploadField({ value, fileError, sourceError, onChange }) {
  const inputRef = useRef(null)

  function handleFileChange(event) {
    const file = event.target.files?.[0] ?? null

    if (!file) {
      onChange(null)
      return
    }

    if (!isPdfFile(file)) {
      event.target.value = ""
      onChange(null, "Only PDF files are allowed.")
      return
    }

    onChange(file)
  }

  function handleRemoveFile() {
    if (inputRef.current) {
      inputRef.current.value = ""
    }

    onChange(null)
  }

  const error = fileError ?? sourceError

  return (
    <div className="space-y-2">
      <Label htmlFor="resume-upload">Current Resume Upload</Label>
      <div className="rounded-md border border-dashed border-border bg-muted/30 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md border bg-background">
              {value ? (
                <FileText className="size-5 text-foreground" />
              ) : (
                <Upload className="size-5 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {value ? value.name : "Upload PDF resume"}
              </p>
              <p className="text-sm text-muted-foreground">
                PDF files only, optional when CV text is provided.
              </p>
            </div>
          </div>
          {value ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemoveFile}
            >
              Remove
            </Button>
          ) : null}
        </div>
        <Input
          ref={inputRef}
          id="resume-upload"
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          aria-invalid={Boolean(error)}
          aria-describedby="resume-upload-helper"
          className="mt-4"
        />
      </div>
      <p id="resume-upload-helper" className="text-sm text-muted-foreground">
        Provide either a PDF resume here or paste your current CV text above.
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

export default ResumeUploadField
