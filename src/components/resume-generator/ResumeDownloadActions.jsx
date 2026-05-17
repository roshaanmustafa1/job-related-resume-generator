import { useState } from "react"
import { Download, FileImage, LoaderCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  downloadResumeAsJPG,
  downloadResumeAsPDF,
} from "@/utils/downloadResume"

function ResumeDownloadActions({ resumeRef, onError }) {
  const [activeDownload, setActiveDownload] = useState("")

  function handlePDFDownload() {
    setActiveDownload("pdf")
    onError("")

    downloadResumeAsPDF(resumeRef.current)
      .catch(function (error) {
        onError(error.message || "Failed to download PDF.")
      })
      .finally(function () {
        setActiveDownload("")
      })
  }

  function handleJPGDownload() {
    setActiveDownload("jpg")
    onError("")

    downloadResumeAsJPG(resumeRef.current)
      .catch(function (error) {
        onError(error.message || "Failed to download JPG.")
      })
      .finally(function () {
        setActiveDownload("")
      })
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button
        type="button"
        size="sm"
        onClick={handlePDFDownload}
        disabled={Boolean(activeDownload)}
        className="w-full sm:w-auto"
      >
        {activeDownload === "pdf" ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <Download className="size-4" />
        )}
        Download as PDF
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleJPGDownload}
        disabled={Boolean(activeDownload)}
        className="w-full sm:w-auto"
      >
        {activeDownload === "jpg" ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <FileImage className="size-4" />
        )}
        Download as JPG
      </Button>
    </div>
  )
}

export default ResumeDownloadActions
