import { useMemo, useRef, useState } from "react"
import { AlertCircle, Check, Clipboard } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import ResumeDownloadActions from "@/components/resume-generator/ResumeDownloadActions"
import ResumeTemplate from "@/components/resume-generator/ResumeTemplate"
import {
  parseResumeResponse,
  sanitizeResumeText,
} from "@/utils/parseResumeResponse"

function GeneratedResumePreview({ resume, sourceText }) {
  const [copied, setCopied] = useState(false)
  const [downloadError, setDownloadError] = useState("")
  const resumeRef = useRef(null)
  const resumeData = useMemo(
    function () {
      return parseResumeResponse(resume, sourceText)
    },
    [resume, sourceText]
  )
  const cleanedResume = useMemo(
    function () {
      return sanitizeResumeText(resume)
    },
    [resume]
  )

  function handleCopy() {
    if (!resume) {
      return
    }

    navigator.clipboard
      .writeText(cleanedResume || resume)
      .then(function () {
        setCopied(true)
        window.setTimeout(function () {
          setCopied(false)
        }, 1800)
      })
      .catch(function () {
        setCopied(false)
      })
  }

  if (!resume) {
    return null
  }

  return (
    <Card className="overflow-hidden border-0 bg-transparent shadow-none">
      <CardHeader className="flex flex-col gap-4 border-b bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle>Generated Resume Template</CardTitle>
          <CardDescription>
            Download the formatted resume or review the raw AI response below.
          </CardDescription>
        </div>
        <ResumeDownloadActions
          resumeRef={resumeRef}
          onError={setDownloadError}
        />
      </CardHeader>

      <CardContent className="space-y-4 p-4 sm:p-6">
        {downloadError ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Download failed</AlertTitle>
            <AlertDescription>{downloadError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="overflow-x-auto rounded-lg bg-muted/40 p-3 sm:p-5">
          <div className="mx-auto w-full max-w-[900px] shadow-xl">
            <ResumeTemplate resumeData={resumeData} resumeRef={resumeRef} />
          </div>
        </div>

        <details className="rounded-lg border bg-card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-medium">
            Cleaned AI response
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="size-4" />
                  Copied
                </>
              ) : (
                <>
                  <Clipboard className="size-4" />
                  Copy
                </>
              )}
            </Button>
          </summary>
          <div className="max-h-[420px] overflow-auto border-t p-4">
            <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7 text-foreground">
              {cleanedResume || resume}
            </pre>
          </div>
        </details>
      </CardContent>
    </Card>
  )
}

export default GeneratedResumePreview
