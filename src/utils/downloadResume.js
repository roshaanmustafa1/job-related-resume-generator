import html2canvas from "html2canvas"
import { jsPDF } from "jspdf"

function downloadResumeAsJPG(element) {
  return captureResume(element).then(function (canvas) {
    const imageUrl = canvas.toDataURL("image/jpeg", 1.0)
    const link = document.createElement("a")

    link.href = imageUrl
    link.download = "tailored-resume.jpg"
    link.click()
  })
}

function downloadResumeAsPDF(element) {
  return captureResume(element).then(function (canvas) {
    const imageData = canvas.toDataURL("image/jpeg", 1.0)
    const pdf = new jsPDF("p", "mm", "a4")
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const widthRatio = pageWidth / canvas.width
    const heightRatio = pageHeight / canvas.height
    const ratio = Math.min(widthRatio, heightRatio)
    const imageWidth = canvas.width * ratio
    const imageHeight = canvas.height * ratio
    const x = (pageWidth - imageWidth) / 2
    const y = (pageHeight - imageHeight) / 2

    pdf.addImage(imageData, "JPEG", x, y, imageWidth, imageHeight)

    pdf.save("tailored-resume.pdf")
  })
}

function captureResume(element) {
  if (!element) {
    return Promise.reject(new Error("Resume template is not ready."))
  }

  document.body.classList.add("is-exporting")
  element.classList.add("is-exporting")

  return html2canvas(element, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true,
    width: element.scrollWidth,
    height: element.scrollHeight,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
    onclone: function (clonedDocument) {
      clonedDocument.body.classList.add("is-exporting")
      clonedDocument.body.style.backgroundColor = "#ffffff"
      clonedDocument.body.style.color = "#000000"
    },
  }).finally(function () {
    element.classList.remove("is-exporting")
    document.body.classList.remove("is-exporting")
  })
}

export { downloadResumeAsJPG, downloadResumeAsPDF }
