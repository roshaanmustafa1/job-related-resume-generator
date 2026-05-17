import ResumeGeneratorForm from "@/components/resume-generator/ResumeGeneratorForm"

function ResumeGeneratorPage() {
  return (
    <main className="min-h-svh bg-background px-4 py-10 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <header className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            Job-specific resume builder
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-normal sm:text-4xl">
            AI Resume Tailor
          </h1>
          <p className="text-base leading-7 text-muted-foreground">
            Create a job-specific CV from a pasted job description and either
            your current CV text or a PDF resume.
          </p>
        </header>
        <ResumeGeneratorForm />
      </div>
    </main>
  )
}

export default ResumeGeneratorPage
