import { useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import GeneratedResumePreview from "@/components/resume-generator/GeneratedResumePreview"
import JobDescriptionField from "@/components/resume-generator/JobDescriptionField"
import ResumeTextField from "@/components/resume-generator/ResumeTextField"
import ResumeUploadField from "@/components/resume-generator/ResumeUploadField"
import { generateResume } from "@/services/resumeService"

function ResumeGeneratorForm() {
  const [jobDescription, setJobDescription] = useState("")
  const [resumeText, setResumeText] = useState("")
  const [resumeFile, setResumeFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState("")
  const [apiError, setApiError] = useState("")
  const [generatedResume, setGeneratedResume] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)

  function validateForm() {
    const nextErrors = {}

    if (!jobDescription.trim()) {
      nextErrors.jobDescription = "Job Description is required."
    }

    if (!resumeText.trim() && !resumeFile) {
      nextErrors.resumeSource =
        "Provide either Current CV Text or a Resume PDF."
    }

    if (errors.resumeFile) {
      nextErrors.resumeFile = errors.resumeFile
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function buildFormData() {
    const formData = new FormData()

    formData.append("jobDescription", jobDescription.trim())

    if (resumeText.trim()) {
      formData.append("currentCvText", resumeText.trim())
    }

    if (resumeFile) {
      formData.append("currentResume", resumeFile)
    }

    return formData
  }

  function handleGenerate(event) {
    event.preventDefault()
    setSuccessMessage("")
    setApiError("")
    setGeneratedResume("")

    if (!validateForm()) {
      return
    }

    setIsGenerating(true)

    generateResume(buildFormData())
      .then(function (response) {
        const tailoredResume = response.data?.data?.tailoredResume || ""

        if (!tailoredResume) {
          throw new Error("The backend returned an empty resume response.")
        }

        setGeneratedResume(tailoredResume)
        setSuccessMessage("Tailored CV generated successfully.")
      })
      .catch(function (error) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to generate tailored CV."

        setApiError(message)
      })
      .finally(function () {
        setIsGenerating(false)
      })
  }

  function handleResumeFileChange(file, error) {
    setResumeFile(file)
    clearResponseState()
    setErrors((currentErrors) => ({
      ...currentErrors,
      resumeFile: error,
      resumeSource: file ? undefined : currentErrors.resumeSource,
    }))
  }

  function clearResponseState() {
    setSuccessMessage("")
    setApiError("")
    setGeneratedResume("")
  }

  const hasErrors = Object.values(errors).some(Boolean)

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="border-b bg-muted/30">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-5" />
            </div>
            <div className="space-y-1">
              <CardTitle>Resume Details</CardTitle>
              <CardDescription>
                Add the role requirements and your existing resume source.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <form className="space-y-6" onSubmit={handleGenerate} noValidate>
            {hasErrors ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Review the highlighted fields</AlertTitle>
                <AlertDescription>
                  Please fix the validation errors before generating your CV.
                </AlertDescription>
              </Alert>
            ) : null}

            {apiError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Generation failed</AlertTitle>
                <AlertDescription>{apiError}</AlertDescription>
              </Alert>
            ) : null}

            {successMessage ? (
              <Alert variant="success">
                <CheckCircle2 />
                <AlertTitle>Success</AlertTitle>
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            ) : null}

            <JobDescriptionField
              value={jobDescription}
              error={errors.jobDescription}
              onChange={(value) => {
                setJobDescription(value)
                clearResponseState()
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  jobDescription: value.trim()
                    ? undefined
                    : currentErrors.jobDescription,
                }))
              }}
            />

            <div className="grid gap-6 lg:grid-cols-2">
              <ResumeTextField
                value={resumeText}
                sourceError={errors.resumeSource}
                onChange={(value) => {
                  setResumeText(value)
                  clearResponseState()
                  setErrors((currentErrors) => ({
                    ...currentErrors,
                    resumeSource:
                      value.trim() || resumeFile
                        ? undefined
                        : currentErrors.resumeSource,
                  }))
                }}
              />
              <ResumeUploadField
                value={resumeFile}
                fileError={errors.resumeFile}
                sourceError={errors.resumeSource}
                onChange={handleResumeFileChange}
              />
            </div>

            <div className="flex justify-end border-t pt-6">
              <Button
                type="submit"
                size="lg"
                disabled={isGenerating}
                className="w-full sm:w-auto"
              >
                {isGenerating ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Tailored CV"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <GeneratedResumePreview
        resume={generatedResume}
        sourceText={resumeText}
      />
    </div>
  )
}

export default ResumeGeneratorForm
