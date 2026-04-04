import React, { useState } from 'react'
import { Download, Upload, X, Loader2, FileCheck, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { submitSignedDta, getDtaTemplateUrl } from '@/lib/api/pi'
import { cn } from '@/lib/utils'

interface DtaSubmissionDialogProps {
  proposalId: string
  proposalTitle: string
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function DtaSubmissionDialog({
  proposalId,
  proposalTitle,
  isOpen,
  onClose,
  onSuccess,
}: DtaSubmissionDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  if (!isOpen) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleSubmit = async () => {
    if (!file) {
      toast.error('Please select a file to upload.')
      return
    }

    setIsSubmitting(true)
    try {
      await submitSignedDta(proposalId, file)
      setIsSuccess(true)
      
      // Smooth transition back to homepage after 1.5 seconds
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 1500)
    } catch (error: any) {
      toast.error(`Failed to submit DTA: ${error.message}`)
      setIsSubmitting(false)
    } 
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-300 p-4">
      <Card className="w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
        {/* Success View */}
        {isSuccess && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background animate-in fade-in zoom-in-95 duration-500">
            <div className="rounded-full bg-primary/10 p-4 text-primary animate-bounce">
              <CheckCircle2 size={48} />
            </div>
            <h3 className="mt-4 text-xl font-bold">DTA Submitted!</h3>
            <p className="text-muted-foreground">Redirecting to dashboard...</p>
          </div>
        )}

        {/* Uploading Overlay */}
        {isSubmitting && !isSuccess && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <div className="flex flex-col items-center">
                <span className="text-lg font-semibold animate-pulse">Uploading DTA...</span>
                <span className="text-sm text-muted-foreground">Please do not close this window</span>
              </div>
            </div>
          </div>
        )}

        <CardHeader className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4 h-8 w-8 rounded-full"
            onClick={onClose}
            disabled={isSubmitting}
          >
            <X size={16} />
          </Button>
          <CardTitle>Data Transfer Agreement</CardTitle>
          <CardDescription>
            Proposal: <span className="font-medium text-foreground">{proposalTitle}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className={cn("rounded-lg border bg-muted/30 p-4 transition-opacity", (isSubmitting || isSuccess) && "opacity-50")}>
            <div className="flex items-start gap-4">
              <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
                <Download size={20} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold">1. Download Template</h4>
                <p className="text-xs text-muted-foreground">
                  Get the official DTA template, review the terms, and sign it.
                </p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3 h-9"
                  asChild
                  disabled={isSubmitting}
                >
                  <a href={getDtaTemplateUrl()} download>
                    Download DTA Template
                  </a>
                </Button>
              </div>
            </div>
          </div>

          <div className={cn("rounded-lg border bg-muted/30 p-4 transition-opacity", (isSubmitting || isSuccess) && "opacity-50")}>
            <div className="flex items-start gap-4">
              <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary">
                <Upload size={20} />
              </div>
              <div className="w-full space-y-1">
                <h4 className="text-sm font-semibold">2. Upload Signed Copy</h4>
                <p className="text-xs text-muted-foreground">
                  Upload the signed document to finalize your submission.
                </p>
                
                <div className="mt-4">
                  <label 
                    htmlFor="dta-upload"
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 py-8 transition-all hover:border-primary/50 hover:bg-primary/5",
                      (isSubmitting || isSuccess) && "pointer-events-none opacity-50"
                    )}
                  >
                    {file ? (
                      <div className="flex flex-col items-center gap-2 text-primary font-medium">
                        <FileCheck size={28} />
                        <span className="text-sm">{file.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Upload size={28} strokeWidth={1.5} />
                        <span className="text-sm">Click or drag to upload signed DTA</span>
                      </div>
                    )}
                    <input 
                      id="dta-upload" 
                      type="file" 
                      className="hidden" 
                      onChange={handleFileChange}
                      disabled={isSubmitting}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!file || isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Confirm & Submit'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
